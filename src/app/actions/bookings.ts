"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

const bookingSchema = z.object({
  guestName: z.string().min(1, "Name is required"),
  guestEmail: z.string().email("Invalid email"),
  guestNotes: z.string().optional(),
  meetingType: z.string().min(1, "Meeting type is required"),
  slotDate: z.string().min(1, "Date is required"),
  slotTime: z.string().min(1, "Time is required"),
});

export async function createBookingAction(data: {
  guestName: string;
  guestEmail: string;
  guestNotes?: string;
  meetingType: string;
  slotDate: string;
  slotTime: string;
}) {
  try {
    const validatedData = bookingSchema.parse(data);
    
    // Rate limit check
    const headersList = await headers();
    const ip = headersList.get("x-forwarded-for") || "unknown";
    const { success } = rateLimit(`booking_${ip}`, 5, 60000);
    if (!success) {
      return { success: false, error: "Too many requests. Please try again later." };
    }

    const session = await auth();
    const userId = session?.user?.id;

    if (userId) {
      await prisma.user.upsert({
        where: { id: userId },
        update: {},
        create: {
          id: userId,
          email: validatedData.guestEmail,
          name: validatedData.guestName,
        },
      });
    }

    const randomMeetingId = Math.random().toString(36).substring(2, 6) + "-" + Math.random().toString(36).substring(2, 6);

    const booking = await prisma.booking.create({
      data: {
        userId: userId || null,
        guestName: validatedData.guestName,
        guestEmail: validatedData.guestEmail,
        guestNotes: validatedData.guestNotes || null,
        meetingType: validatedData.meetingType,
        slotDate: validatedData.slotDate,
        slotTime: validatedData.slotTime,
        meetLink: `https://meet.google.com/spc-${randomMeetingId}`,
        status: "SCHEDULED",
      },
    });

    // Send emails to customer and admin
    const { handleBookingNotification } = await import("@/lib/email/mailer");
    await handleBookingNotification({
      guestName: validatedData.guestName,
      guestEmail: validatedData.guestEmail,
      meetingType: validatedData.meetingType,
      slotDate: validatedData.slotDate,
      slotTime: validatedData.slotTime,
      meetLink: booking.meetLink || "",
    });

    revalidatePath("/admin");
    revalidatePath("/book");
    return { success: true, booking };
  } catch (error) {
    console.error("Failed to create booking:", error);
    return { success: false, error: "Failed to record booking in Supabase." };
  }
}

export async function updateBookingStatusAction(
  bookingId: string,
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED"
) {
  try {
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status },
    });

    revalidatePath("/admin");
    return { success: true, updated };
  } catch (error) {
    console.error("Failed to update booking status:", error);
    return { success: false, error: "Failed to update booking." };
  }
}
