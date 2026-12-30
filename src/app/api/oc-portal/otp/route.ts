import crypto from "crypto";
import { NextResponse } from "next/server";
import { findOcLorsByEmail, type OcLorRecord } from "@/data/oc-lors";

export const dynamic = "force-dynamic";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes

function getSecret(): string {
  return (
    process.env.CERTIFICATE_OTP_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.RESEND_API_KEY ||
    "athena-oc-lor-otp-secret-2026"
  );
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  if (local.length <= 2) return `${local[0]}*@${domain}`;
  const visibleStart = local.slice(0, Math.min(3, local.length - 1));
  const visibleEnd = local.length > 4 ? local.slice(-1) : "";
  return `${visibleStart}${"*".repeat(
    Math.max(2, local.length - visibleStart.length - visibleEnd.length)
  )}${visibleEnd}@${domain}`;
}

function hashOtp(email: string, otp: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(`oc-lor::${email.toLowerCase()}::${otp.trim()}`)
    .digest("hex");
}

function signChallenge(payload: { email: string; otpHash: string; exp: number }): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyChallenge(token: string): { email: string; otpHash: string; exp: number } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

function sanitizeLorForClient(r: OcLorRecord) {
  return {
    ...r,
    verifyUrl: `https://projectathena.site/verify-lor/${r.credentialId}`,
  };
}

async function sendOcOtpEmail(toEmail: string, recipientName: string, otp: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Project Athena <official@projectathena.site>";

  if (!apiKey) {
    console.log(`[OC PORTAL OTP SIMULATION] Email OTP for ${toEmail}: ${otp}`);
    return { ok: true };
  }

  const html = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0714; color: #f7f3ec; padding: 32px 16px;">
  <div style="max-width: 560px; margin: 0 auto; background-color: #140b24; border: 2px solid #dfd3b8; padding: 28px;">
    <p style="margin: 0 0 8px; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #dfd3b8; font-weight: 700;">
      Project Athena • OC &amp; Secretariat Portal
    </p>
    <h1 style="margin: 0 0 14px; font-size: 22px; color: #f7f3ec;">
      Your LOR &amp; Credential Verification Code
    </h1>
    <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #dfd8cc;">
      Hi <strong>${recipientName}</strong>,<br/>
      Use the 6-digit verification code below to access your official Letter of Recommendation &amp; credentials from <strong>Athena Summit 2026</strong>:
    </p>
    <div style="background-color: #0b0714; border: 2px solid #dfd3b8; padding: 18px; text-align: center; margin: 20px 0;">
      <span style="font-family: monospace; font-size: 32px; font-weight: 900; letter-spacing: 0.35em; color: #dfd3b8;">
        ${otp}
      </span>
    </div>
    <p style="margin: 0; font-size: 12px; color: #9e8e6e;">
      This code expires in 10 minutes. Once verified, you can download your PDF Letter of Recommendation and add it directly to your LinkedIn profile.
    </p>
  </div>
</div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from,
      to: [toEmail],
      subject: `${otp} — Your Project Athena OC Portal Verification Code`,
      html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Resend OC OTP error:", errText);
    return { ok: false, error: "Failed to send OTP email" };
  }
  return { ok: true };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body as { action?: string };

    if (action === "request_otp") {
      const { email } = body as { email?: string };
      if (!email?.trim()) {
        return NextResponse.json(
          { error: "Please enter your registered email address." },
          { status: 400 }
        );
      }

      const matches = findOcLorsByEmail(email);
      if (matches.length === 0) {
        return NextResponse.json(
          {
            error:
              "No OC / Core Team / Secretariat LOR found for that email address. Please contact the Secretariat if you need assistance.",
          },
          { status: 404 }
        );
      }

      const recipientEmail = matches[0].email;
      const recipientName = matches[0].recipientName;
      const otp = String(crypto.randomInt(100000, 1000000));
      const exp = Date.now() + OTP_TTL_MS;
      const otpHash = hashOtp(recipientEmail, otp);
      const challengeToken = signChallenge({ email: recipientEmail, otpHash, exp });

      const emailRes = await sendOcOtpEmail(recipientEmail, recipientName, otp);
      if (!emailRes.ok) {
        return NextResponse.json(
          { error: emailRes.error || "Could not send verification email." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        challengeToken,
        maskedEmail: maskEmail(recipientEmail),
        recipientName,
      });
    }

    if (action === "verify_otp") {
      const { challengeToken, otp } = body as { challengeToken?: string; otp?: string };
      if (!challengeToken || !otp?.trim()) {
        return NextResponse.json(
          { error: "Verification token and 6-digit OTP are required." },
          { status: 400 }
        );
      }

      const payload = verifyChallenge(challengeToken);
      if (!payload) {
        return NextResponse.json(
          { error: "Invalid verification session. Please request a new OTP." },
          { status: 400 }
        );
      }

      if (Date.now() > payload.exp) {
        return NextResponse.json(
          { error: "This OTP has expired. Please request a new code." },
          { status: 400 }
        );
      }

      const submittedHash = hashOtp(payload.email, otp);
      if (submittedHash !== payload.otpHash) {
        return NextResponse.json(
          { error: "Incorrect verification code. Please check your email and try again." },
          { status: 401 }
        );
      }

      const lors = findOcLorsByEmail(payload.email);
      return NextResponse.json({
        success: true,
        lors: lors.map(sanitizeLorForClient),
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("POST /api/oc-portal/otp error:", error);
    return NextResponse.json(
      { error: "Verification service error. Please try again." },
      { status: 500 }
    );
  }
}
