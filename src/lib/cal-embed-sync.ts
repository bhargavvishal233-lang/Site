import type { getCalApi } from "@calcom/embed-react";

type CalApiInstance = Awaited<ReturnType<typeof getCalApi>>;

const attachedNamespaces = new Set<string>();
const syncedUids = new Set<string>();

interface SyncPayload {
  calUid?: string;
  guestName?: string;
  guestEmail?: string;
  guestNotes?: string;
  meetingType?: string;
  startTime?: string;
  meetLink?: string;
}

function sendSyncPayload(payload: SyncPayload) {
  if (payload.calUid) {
    // Prefer skipping duplicate v2 fire only if no richer guest details are present
    const cacheKey = `${payload.calUid}:${payload.guestEmail || ""}`;
    if (syncedUids.has(cacheKey)) return;
    syncedUids.add(cacheKey);
  }

  void fetch("/api/bookings/cal", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch((err) => {
    console.warn("[Cal Embed] Failed to sync booking:", err);
  });
}

function asRecord(val: unknown): Record<string, unknown> | undefined {
  return val && typeof val === "object" ? (val as Record<string, unknown>) : undefined;
}

function asString(val: unknown): string | undefined {
  return typeof val === "string" && val.trim() ? val.trim() : undefined;
}

/**
 * Registers Cal.com booking success listeners once per embed namespace
 * so completed bookings sync immediately to Supabase.
 */
export function attachCalBookingSync(cal: CalApiInstance, namespace: string) {
  if (attachedNamespaces.has(namespace)) return;
  attachedNamespaces.add(namespace);

  cal("on", {
    action: "bookingSuccessfulV2",
    callback: (event) => {
      const data = event.detail?.data;
      if (!data) return;

      sendSyncPayload({
        calUid: asString(data.uid),
        meetingType: asString(data.title),
        startTime: asString(data.startTime),
        meetLink: asString(data.videoCallUrl),
      });
    },
  });

  cal("on", {
    action: "bookingSuccessful",
    callback: (event) => {
      const detailData = event.detail?.data;
      const bookingObj = asRecord(detailData?.booking);
      const eventTypeObj = asRecord(detailData?.eventType);
      const attendees = Array.isArray(bookingObj?.attendees)
        ? (bookingObj.attendees as unknown[])
        : [];
      const firstAttendee = asRecord(attendees[0]);
      const responses = asRecord(bookingObj?.responses);
      const nameResp = asRecord(responses?.name);
      const emailResp = asRecord(responses?.email);
      const notesResp = asRecord(responses?.notes);

      sendSyncPayload({
        calUid: asString(bookingObj?.uid),
        guestName: asString(firstAttendee?.name) || asString(nameResp?.value),
        guestEmail: asString(firstAttendee?.email) || asString(emailResp?.value),
        guestNotes:
          asString(bookingObj?.description) || asString(notesResp?.value),
        meetingType:
          asString(bookingObj?.title) || asString(eventTypeObj?.title),
        startTime:
          asString(bookingObj?.startTime) || asString(detailData?.date),
        meetLink: asString(bookingObj?.videoCallUrl),
      });
    },
  });
}

