import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { CAL_FALLBACK_URL } from "@/lib/cal";

export interface CalBookingSyncInput {
  calUid?: string;
  guestName?: string;
  guestEmail?: string;
  guestNotes?: string;
  meetingType?: string;
  startTime?: string;
  meetLink?: string;
  status?: "SCHEDULED" | "COMPLETED" | "CANCELLED";
  userId?: string | null;
  notify?: boolean;
}

const PLACEHOLDER_EMAIL = "pending@cal.com";
const PLACEHOLDER_NAME = "Cal.com Guest";

/**
 * Formats an ISO timestamp into date (YYYY-MM-DD) and time (e.g. "04:30 PM IST") strings.
 */
export function formatCalSlot(isoString?: string): { slotDate: string; slotTime: string } {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) {
    const now = new Date();
    return {
      slotDate: now.toISOString().slice(0, 10),
      slotTime: "TBD",
    };
  }

  const slotDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

  const slotTime =
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date) + " IST";

  return { slotDate, slotTime };
}

/**
 * Upserts a Cal.com booking into Supabase via Prisma, avoiding duplicate rows across
 * client embed events and server-side Cal.com webhooks.
 */
export async function syncCalBookingToSupabase(input: CalBookingSyncInput) {
  const { slotDate, slotTime } = formatCalSlot(input.startTime);
  const cleanEmail = input.guestEmail?.trim().toLowerCase();
  const cleanName = input.guestName?.trim();
  const cleanNotes = input.guestNotes?.trim() || null;
  const meetingType = input.meetingType?.trim() || "Cal.com Consultation";
  const meetLink = input.meetLink?.trim() || CAL_FALLBACK_URL;
  const status = input.status || "SCHEDULED";

  // Link to an existing Spectrum user by explicit userId or email when available
  let resolvedUserId: string | null = input.userId || null;
  if (!resolvedUserId && cleanEmail) {
    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
      select: { id: true },
    });
    resolvedUserId = existingUser?.id || null;
  }

  let booking;
  let isCreated = false;

  if (input.calUid) {
    const existing = await prisma.booking.findUnique({
      where: { calUid: input.calUid },
    });

    if (existing) {
      booking = await prisma.booking.update({
        where: { calUid: input.calUid },
        data: {
          userId: resolvedUserId ?? existing.userId,
          guestName:
            cleanName && cleanName !== PLACEHOLDER_NAME
              ? cleanName
              : existing.guestName,
          guestEmail:
            cleanEmail && cleanEmail !== PLACEHOLDER_EMAIL
              ? cleanEmail
              : existing.guestEmail,
          guestNotes: cleanNotes ?? existing.guestNotes,
          meetingType: input.meetingType?.trim() || existing.meetingType,
          slotDate: input.startTime ? slotDate : existing.slotDate,
          slotTime: input.startTime ? slotTime : existing.slotTime,
          meetLink: input.meetLink?.trim() || existing.meetLink,
          status,
        },
      });
    } else {
      isCreated = true;
      booking = await prisma.booking.create({
        data: {
          calUid: input.calUid,
          userId: resolvedUserId,
          guestName: cleanName || PLACEHOLDER_NAME,
          guestEmail: cleanEmail || PLACEHOLDER_EMAIL,
          guestNotes: cleanNotes,
          meetingType,
          slotDate,
          slotTime,
          meetLink,
          status,
        },
      });
    }
  } else {
    isCreated = true;
    booking = await prisma.booking.create({
      data: {
        userId: resolvedUserId,
        guestName: cleanName || PLACEHOLDER_NAME,
        guestEmail: cleanEmail || PLACEHOLDER_EMAIL,
        guestNotes: cleanNotes,
        meetingType,
        slotDate,
        slotTime,
        meetLink,
        status,
      },
    });
  }

  if (
    input.notify &&
    isCreated &&
    cleanEmail &&
    cleanEmail !== PLACEHOLDER_EMAIL
  ) {
    try {
      const { handleBookingNotification } = await import("@/lib/email/mailer");
      await handleBookingNotification({
        guestName: booking.guestName,
        guestEmail: booking.guestEmail,
        meetingType: booking.meetingType,
        slotDate: booking.slotDate,
        slotTime: booking.slotTime,
        meetLink: booking.meetLink,
      });
    } catch (emailErr) {
      console.warn("[Cal Sync] Notification email failed:", emailErr);
    }
  }

  revalidatePath("/admin");
  revalidatePath("/book");

  return { booking, isCreated };
}

