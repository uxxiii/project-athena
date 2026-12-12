import { NextResponse } from "next/server";
import { registrationApiSchema } from "@/lib/api-schemas";
import { getAvailability } from "@/lib/availability";
import { allocateDelegate } from "@/lib/allocation";
import { addRegistration, readRegistrations } from "@/lib/storage";
import { getCommitteeById } from "@/data/committees";
import { getEventBySlug } from "@/data/events";
import { generateSequentialRegistrationId } from "@/lib/registration-id";
import { isRegistrationPausedForChildrensDaySale } from "@/lib/diwali";
import { isMasterclassRegistrationOpen } from "@/lib/pricing";
import type { Registration } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registrationApiSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid registration data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const event = getEventBySlug(data.eventSlug);

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    if (!event.registrationOpen) {
      return NextResponse.json(
        { error: "Registration is closed for this event" },
        { status: 403 }
      );
    }

    if (data.eventSlug !== "mun-picnic" && isRegistrationPausedForChildrensDaySale()) {
      return NextResponse.json(
        {
          error:
            "Registrations are temporarily closed for 10 minutes (8:50 PM – 9:00 PM IST) and will reopen at 9:00 PM IST with the Children's Day Sale (₹1,100)!",
        },
        { status: 403 }
      );
    }

    const existingRegistrations = await readRegistrations();
    const duplicate = existingRegistrations.find(
      (r) =>
        r.eventSlug === data.eventSlug &&
        r.email.trim().toLowerCase() === data.email.trim().toLowerCase()
    );

    if (duplicate) {
      return NextResponse.json(
        { error: "A registration with this email address already exists for this event." },
        { status: 409 }
      );
    }

    if (data.eventSlug === "athena-masterclass") {
      if (!isMasterclassRegistrationOpen()) {
        return NextResponse.json(
          { error: "Athena Masterclass registrations open on 17th December 2026." },
          { status: 403 }
        );
      }

      if (data.termsAccepted !== true) {
        return NextResponse.json(
          { error: "Please accept the Terms & Conditions regarding the ₹500 fee before submitting." },
          { status: 400 }
        );
      }

      const registration: Registration = {
        id: generateSequentialRegistrationId(data.eventSlug, existingRegistrations),
        eventSlug: data.eventSlug,
        name: data.name,
        phone: data.phone,
        email: data.email,
        classYear: data.classYear,
        institution: data.institution,
        committeePreferences: data.committeePreferences,
        munExperience: data.munExperience,
        reference: data.reference,
        notes: data.notes,
        createdAt: new Date().toISOString(),
        status: "pending",
        assignedCommittee: data.committeePreferences?.[0] || "UN / Indian Committee Track",
        assignedPortfolio: "Masterclass Participant",
        assignedAgenda: "4-Day MUN & Mock Parliament Intensive (₹500 Payment Link via Email)",
      };

      await addRegistration(registration);

      try {
        const { sendMasterclassSubmissionEmail } = await import("@/lib/email");
        await sendMasterclassSubmissionEmail(registration);
      } catch (emailErr) {
        console.warn("Failed to send masterclass submission email:", emailErr);
      }

      return NextResponse.json({ registration }, { status: 201 });
    }

    // Specialized flow for MUN Picnic: Training Workshop + Potluck + Games
    if (data.eventSlug === "mun-picnic") {
      const picnicRegistrations = existingRegistrations.filter(
        (r) => r.eventSlug === "mun-picnic" && r.status !== "rejected"
      );

      const capacity = event.capacity ?? 100;
      if (picnicRegistrations.length >= capacity) {
        return NextResponse.json(
          { error: `Registration is full! The ${capacity}-seat capacity limit has been reached.` },
          { status: 403 }
        );
      }

      const registration: Registration = {
        id: generateSequentialRegistrationId(data.eventSlug, existingRegistrations),
        eventSlug: data.eventSlug,
        name: data.name,
        phone: data.phone,
        email: data.email,
        classYear: data.classYear,
        institution: data.institution,
        munExperience: data.munExperience,
        reference: data.reference,
        paymentScreenshot: data.paymentScreenshot,
        foodPreference: data.foodPreference,
        notes: data.notes,
        createdAt: new Date().toISOString(),
        status: "pending",
        assignedCommittee: "Training Workshop & Potluck",
        assignedPortfolio: "Picnic Delegate Pass",
        assignedAgenda: "MUN Training Workshop, Diplomatic Games & Community Potluck",
      };

      await addRegistration(registration);

      // Trigger asynchronous/simulated submission receipt email
      try {
        const { sendPicnicSubmissionEmail } = await import("@/lib/email");
        await sendPicnicSubmissionEmail(registration);
      } catch (emailErr) {
        console.warn("Failed to send picnic submission email:", emailErr);
      }

      return NextResponse.json({ registration }, { status: 201 });
    }

    // Default flow for Athena Summit conference committees
    const availability = await getAvailability();
    const allocation = allocateDelegate(data, availability);

    if (!allocation) {
      return NextResponse.json(
        { error: "No available committees or portfolios matching your preferences." },
        { status: 409 }
      );
    }

    const committee = getCommitteeById(allocation.committeeId);

    const registration: Registration = {
      id: generateSequentialRegistrationId(data.eventSlug, existingRegistrations),
      eventSlug: data.eventSlug,
      name: data.name,
      phone: data.phone,
      email: data.email,
      classYear: data.classYear,
      institution: data.institution,
      committeePreferences: data.committeePreferences,
      portfolioPreferences: data.portfolioPreferences,
      munExperience: data.munExperience,
      reference: data.reference,
      paymentScreenshot: data.paymentScreenshot,
      isUnscRegistration: data.isUnscRegistration,
      unscDelegate: data.unscDelegate,
      unscDelegatePortfolioPreferences: data.unscDelegatePortfolioPreferences,
      createdAt: new Date().toISOString(),
      status: "pending",
      assignedCommittee: allocation.committeeId,
      assignedPortfolio: allocation.portfolioId,
      assignedAgenda: committee?.agenda ?? allocation.agenda,
    };

    await addRegistration(registration);

    // Trigger receipt submission email (reminding that allocation is pending payment verification)
    try {
      const { sendSummitSubmissionEmail } = await import("@/lib/email");
      await sendSummitSubmissionEmail(registration);
    } catch (emailErr) {
      console.warn("Failed to send summit submission email:", emailErr);
    }

    return NextResponse.json({ registration }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
