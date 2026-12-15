import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { handleAuthNotificationEvent } from "@/lib/email/mailer";
import { rateLimit } from "@/lib/rate-limit";

// Track notified sessions in memory to prevent duplicate emails
const notifiedSessions = new Set<string>();

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    const sessionId = session?.user?.id || "default";

    if (!userId || !session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Deduplication check per session ID
    if (notifiedSessions.has(sessionId)) {
      return NextResponse.json({ status: "already_notified" });
    }
    notifiedSessions.add(sessionId);
    // Evict after 30 minutes
    setTimeout(() => notifiedSessions.delete(sessionId), 30 * 60 * 1000);

    let user = null;
    try {
      user = await prisma.user.findUnique({
        where: { id: userId },
      });
    } catch (dbErr) {
      console.warn("[Auth Notify API] Database lookup skipped (unreachable):", dbErr);
    }

    const email = user?.email || session.user?.email;
    if (!email) {
      return NextResponse.json({ error: "User has no email address" }, { status: 400 });
    }

    const name = user?.name || session.user?.name || "User";
    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";

    const { success } = rateLimit(`notify_${ip}`, 3, 60000);
    if (!success) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    // Determine whether this session represents a brand new sign-up or returning sign-in
    // If user account was created within the last 2 minutes, treat as sign up
    const isNewUser = user?.createdAt
      ? Date.now() - user.createdAt.getTime() < 2 * 60 * 1000
      : false;
    const type = isNewUser ? "SIGN_UP" : "SIGN_IN";

    console.log(`[Auth Notify API] Triggering ${type} email dispatch for: ${email}`);

    const result = await handleAuthNotificationEvent({
      type,
      email,
      name,
      userId,
      ipAddress: ip,
    });

    return NextResponse.json({
      success: true,
      type,
      dispatchedToClient: result.clientSuccess,
      dispatchedToAdmin: result.adminSuccess,
    });
  } catch (error: unknown) {
    console.error("[Auth Notify API] Error dispatching auth notification:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
