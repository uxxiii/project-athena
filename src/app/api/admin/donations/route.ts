import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth/admin";
import { readDonations } from "@/lib/donations-storage";

export async function GET(request: Request) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const donations = await readDonations();
    return NextResponse.json({ success: true, donations });
  } catch (error) {
    console.error("Admin donation read error:", error);
    return NextResponse.json({ error: "Unable to retrieve donations." }, { status: 500 });
  }
}
