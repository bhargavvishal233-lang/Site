"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { handleTemplateInquiryNotification } from "@/lib/email/mailer";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

const inquirySchema = z.object({
  clientName: z.string().min(1, "Name is required"),
  clientEmail: z.string().email("Invalid email"),
  company: z.string().optional(),
  budgetRange: z.string().optional(),
  templateId: z.string().optional(),
  templateName: z.string().optional(),
  notes: z.string().optional(),
});

export async function createInquiryAction(data: {
  clientName: string;
  clientEmail: string;
  company?: string;
  budgetRange?: string;
  templateId?: string;
  templateName?: string;
  notes?: string;
}) {
  try {
    const validatedData = inquirySchema.parse(data);
    
    // Rate limit check
    const headersList = await headers();
    const ip = headersList.get("x-forwarded-for") || "unknown";
    const { success } = rateLimit(`inquiry_${ip}`, 5, 60000);
    if (!success) {
      return { success: false, error: "Too many requests. Please try again later." };
    }

    const session = await auth();
    const userId = session?.user?.id;

    // If logged in and user record doesn't exist in Postgres yet, upsert it
    if (userId) {
      await prisma.user.upsert({
        where: { id: userId },
        update: {},
        create: {
          id: userId,
          email: validatedData.clientEmail,
          name: validatedData.clientName,
          company: validatedData.company || null,
        },
      });
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        userId: userId || null,
        clientName: validatedData.clientName,
        clientEmail: validatedData.clientEmail,
        company: validatedData.company || null,
        budgetRange: validatedData.budgetRange || "₹15,000 - ₹20,000",
        templateId: validatedData.templateId || null,
        templateName: validatedData.templateName || null,
        notes: validatedData.notes || null,
        status: "NEW",
      },
    });

    revalidatePath("/admin");

    // Dispatch automated confirmation emails to both client and admin
    await handleTemplateInquiryNotification({
      clientName: validatedData.clientName,
      clientEmail: validatedData.clientEmail,
      templateName: validatedData.templateName || "Custom Template Blueprint",
      templateId: validatedData.templateId,
      company: validatedData.company,
      budgetRange: validatedData.budgetRange,
      notes: validatedData.notes,
    });

    return { success: true, inquiry };
  } catch (error: any) {
    console.error("[Inquiries Action] Failed to process inquiry:", error);
    return { success: false, error: error?.message || "Failed to submit inquiry to Supabase." };
  }
}

export async function updateInquiryStatusAction(
  inquiryId: string,
  status: "NEW" | "CONTACTED" | "MEETING_SCHEDULED" | "PROPOSAL_SENT" | "CLOSED_WON" | "CLOSED_LOST"
) {
  try {
    const updated = await prisma.inquiry.update({
      where: { id: inquiryId },
      data: { status },
    });

    revalidatePath("/admin");
    return { success: true, updated };
  } catch (error) {
    console.error("Status update error:", error);
    return { success: false, error: "Unable to update inquiry status." };
  }
}
