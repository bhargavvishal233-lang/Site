import React from "react";
import { BookingCalendar } from "@/components/BookingCalendar";
import { Badge } from "@/components/ui/Badge";
import { Footer } from "@/components/layout/Footer";

export default function BookPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <section className="pt-12 pb-10 max-w-5xl mx-auto px-6 text-center">
        <Badge>ONLINE CALENDAR</Badge>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-charcoal mt-4">
          Schedule a <span className="bracket-accent text-crimson">Project Consultation</span>
        </h1>
        <p className="text-charcoal-muted mt-3 max-w-xl mx-auto text-sm sm:text-base">
          Choose a convenient time below to discuss your project scope, architecture, and timeline.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-24">
        <BookingCalendar />
      </section>

      <Footer />
    </div>
  );
}
