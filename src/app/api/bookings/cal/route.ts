import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { rateLimit } from "@/lib/rate-limit";
import { syncCalBookingToSupabase } from "@/lib/cal-sync";

const calEmbedBookingSchema = z.object({
  calUid: z.string().min(1).max(200).optional(),
  guestName: z.string().max(200).optional(),
  guestEmail: z.string().email().optional(),
  guestNotes: z.string().max(2000).optional(),
  meetingType: z.string().max(200).optional(),
  startTime: z.string().max(100).optional(),
  meetLink: z.string().url().max(500).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    const { success } = rateLimit(`cal_embed_${ip}`, 10, 60000);
    if (!success) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const rawBody: unknown = await req.json();
    const parsed = calEmbedBookingSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid booking payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const session = await auth().catch(() => null);
    const data = parsed.data;

    const result = await syncCalBookingToSupabase({
      calUid: data.calUid,
      guestName: data.guestName || session?.user?.name || undefined,
      guestEmail: data.guestEmail || session?.user?.email || undefined,
      guestNotes: data.guestNotes,
      meetingType: data.meetingType,
      startTime: data.startTime,
      meetLink: data.meetLink,
      userId: session?.user?.id || null,
      status: "SCHEDULED",
      notify: true,
    });

    return NextResponse.json({
      success: true,
      bookingId: result.booking.id,
      created: result.isCreated,
    });
  } catch (error) {
    console.error("[Cal Embed Sync API] Error saving booking:", error);
    return NextResponse.json(
      { error: "Failed to record Cal.com booking" },
      { status: 500 }
    );
  }
}

