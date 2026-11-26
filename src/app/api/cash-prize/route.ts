import { NextResponse } from "next/server";
import { ADMIN_MASTER_PASSWORD } from "@/lib/scorecard-storage";
import {
  readCashPrizeStore,
  writeCashPrizeStore,
  type CashPrizeClaim,
} from "@/lib/cash-prize-storage";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const adminPassword = searchParams.get("adminPassword") || "";

    if (adminPassword !== ADMIN_MASTER_PASSWORD) {
      return NextResponse.json({ error: "Unauthorized admin access" }, { status: 401 });
    }

    const store = await readCashPrizeStore();
    return NextResponse.json({
      claims: store.claims,
      updatedAt: store.updatedAt,
    });
  } catch (error) {
    console.error("GET /api/cash-prize error:", error);
    return NextResponse.json({ error: "Failed to load cash prize claims" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body as { action?: string };
    const store = await readCashPrizeStore();

    if (action === "update_status") {
      const { adminPassword, id, status } = body as {
        adminPassword?: string;
        id?: string;
        status?: "pending" | "paid";
      };
      if (adminPassword !== ADMIN_MASTER_PASSWORD) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      if (!id || (status !== "pending" && status !== "paid")) {
        return NextResponse.json({ error: "Invalid request" }, { status: 400 });
      }
      const target = store.claims.find((c) => c.id === id);
      if (!target) {
        return NextResponse.json({ error: "Claim not found" }, { status: 404 });
      }
      target.status = status;
      target.paidAt = status === "paid" ? new Date().toISOString() : undefined;
      await writeCashPrizeStore(store);
      return NextResponse.json({ success: true, claim: target, claims: store.claims });
    }

    if (action === "delete") {
      const { adminPassword, id } = body as { adminPassword?: string; id?: string };
      if (adminPassword !== ADMIN_MASTER_PASSWORD) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      store.claims = store.claims.filter((c) => c.id !== id);
      await writeCashPrizeStore(store);
      return NextResponse.json({ success: true, claims: store.claims });
    }

    // Public winner submission
    const {
      name,
      className,
      section,
      phone,
      committee,
      upiId,
      upiQrImage,
      parentConsent,
    } = body as Partial<CashPrizeClaim>;

    if (!name?.trim() || !className?.trim() || !section?.trim() || !phone?.trim() || !committee?.trim() || !upiId?.trim()) {
      return NextResponse.json(
        { error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    if (!upiQrImage || !String(upiQrImage).startsWith("data:image/")) {
      return NextResponse.json(
        { error: "Please upload a valid UPI QR code image." },
        { status: 400 }
      );
    }

    if (parentConsent !== true) {
      return NextResponse.json(
        { error: "Parents' consent confirmation is required to proceed." },
        { status: 400 }
      );
    }

    const claim: CashPrizeClaim = {
      id: `PRIZE-${String(store.claims.length + 1).padStart(3, "0")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      name: name.trim(),
      className: className.trim(),
      section: section.trim(),
      phone: phone.trim(),
      committee: committee.trim(),
      upiId: upiId.trim(),
      upiQrImage: String(upiQrImage),
      parentConsent: true,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    store.claims.unshift(claim);
    await writeCashPrizeStore(store);

    return NextResponse.json({ success: true, claim });
  } catch (error) {
    console.error("POST /api/cash-prize error:", error);
    return NextResponse.json({ error: "Failed to process cash prize claim" }, { status: 500 });
  }
}
