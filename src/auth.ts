import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === "production" ? "__Secure-authjs.session-token" : "authjs.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID || process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET || process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id ?? token.sub;
        token.role = (user as typeof user & { role?: string }).role || "CLIENT";

        // Best-effort sync to Supabase User table without blocking sign-in if DB is paused
        if (user.email) {
          try {
            const dbUser = await prisma.user.upsert({
              where: { email: user.email },
              update: {
                name: user.name || undefined,
                image: user.image || undefined,
              },
              create: {
                email: user.email,
                name: user.name || null,
                image: user.image || null,
                emailVerified: account ? new Date() : null,
              },
              select: { id: true, role: true },
            });
            token.id = dbUser.id;
            token.role = dbUser.role;
          } catch (dbErr) {
            console.warn("[Auth] Skipping Supabase user sync (database unreachable):", dbErr);
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) || (token.sub as string) || "";
        (session.user as typeof session.user & { role?: string }).role =
          (token.role as string) || "CLIENT";
      }
      return session;
    },
  },
});
