import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { syncCalBookingToSupabase } from "@/lib/cal-sync";

const calAttendeeSchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional(),
});

const calResponseValueSchema = z
  .union([
    z.string(),
    z.object({
      value: z.union([z.string(), z.array(z.string())]).optional(),
    }),
  ])
  .optional();

const calWebhookPayloadSchema = z
  .object({
    uid: z.string().optional(),
    title: z.string().optional(),
    eventTitle: z.string().optional(),
    startTime: z.string().optional(),
    additionalNotes: z.string().optional(),
    description: z.string().optional(),
    location: z.string().optional(),
    attendees: z.array(calAttendeeSchema).optional(),
    responses: z.record(z.string(), calResponseValueSchema).optional(),
    metadata: z
      .object({
        videoCallUrl: z.string().optional(),
      })
      .passthrough()
      .optional(),
    videoCallData: z
      .object({
        url: z.string().optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();

const calWebhookBodySchema = z.object({
  triggerEvent: z.string().min(1),
  payload: calWebhookPayloadSchema.optional(),
});

function extractResponseText(
  responses: Record<string, z.infer<typeof calResponseValueSchema>> | undefined,
  key: string
): string | undefined {
  const entry = responses?.[key];
  if (!entry) return undefined;
  if (typeof entry === "string") return entry;
  if (Array.isArray(entry.value)) return entry.value.join(", ");
  return entry.value;
}

function verifyCalSignature(rawBody: string, signatureHeader: string | null): boolean {
  const secret = process.env.CAL_WEBHOOK_SECRET;
  if (!secret) return true;
  if (!signatureHeader) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  const provided = signatureHeader.replace(/^sha256=/, "").trim();
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");

  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-cal-signature-256");

    if (!verifyCalSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }

    let jsonBody: unknown;
    try {
      jsonBody = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsed = calWebhookBodySchema.safeParse(jsonBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid Cal.com webhook payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { triggerEvent, payload } = parsed.data;

    if (triggerEvent === "PING") {
      return NextResponse.json({ success: true, message: "pong" });
    }

    if (!payload) {
      return NextResponse.json({ error: "Missing payload" }, { status: 400 });
    }

    const primaryAttendee = payload.attendees?.[0];
    const guestEmail =
      primaryAttendee?.email ||
      extractResponseText(payload.responses, "email");
    const guestName =
      primaryAttendee?.name ||
      extractResponseText(payload.responses, "name");
    const guestNotes =
      payload.additionalNotes ||
      extractResponseText(payload.responses, "notes") ||
      payload.description;

    const candidateUrl =
      payload.videoCallData?.url ||
      payload.metadata?.videoCallUrl ||
      (payload.location?.startsWith("http") ? payload.location : undefined);

    const status =
      triggerEvent === "BOOKING_CANCELLED" ? "CANCELLED" : "SCHEDULED";

    const result = await syncCalBookingToSupabase({
      calUid: payload.uid,
      guestName,
      guestEmail,
      guestNotes,
      meetingType: payload.title || payload.eventTitle || "Cal.com Consultation",
      startTime: payload.startTime,
      meetLink: candidateUrl,
      status,
      notify: triggerEvent === "BOOKING_CREATED",
    });

    return NextResponse.json({
      success: true,
      event: triggerEvent,
      bookingId: result.booking.id,
    });
  } catch (error) {
    console.error("[Cal Webhook API] Error processing webhook:", error);
    return NextResponse.json(
      { error: "Failed to process Cal.com webhook" },
      { status: 500 }
    );
  }
}

