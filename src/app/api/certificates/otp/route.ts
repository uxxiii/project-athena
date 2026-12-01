import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  findCertificatesByIdentifier,
  type CertificateRecord,
} from "@/data/certificates";
import { readRegistrations } from "@/lib/storage";

export const dynamic = "force-dynamic";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes

function getSecret(): string {
  return (
    process.env.CERTIFICATE_OTP_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.RESEND_API_KEY ||
    "athena-cert-otp-secret-2026"
  );
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  if (local.length <= 2) return `${local[0]}*@${domain}`;
  const visibleStart = local.slice(0, Math.min(3, local.length - 1));
  const visibleEnd = local.length > 4 ? local.slice(-1) : "";
  return `${visibleStart}${"*".repeat(Math.max(2, local.length - visibleStart.length - visibleEnd.length))}${visibleEnd}@${domain}`;
}

function hashOtp(email: string, otp: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(`${email.toLowerCase()}::${otp.trim()}`)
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
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

function sanitizeCertForClient(c: CertificateRecord) {
  return {
    credentialId: c.credentialId,
    regId: c.regId,
    recipientName: c.recipientName,
    committeeShort: c.committeeShort,
    committeeName: c.committeeName,
    award: c.award,
    category: c.category,
    eventTitle: c.eventTitle,
    eventDates: c.eventDates,
    issueDate: c.issueDate,
    issuedBy: c.issuedBy,
    collaborators: c.collaborators,
    imageUrl: c.imageUrl,
    driveDownloadUrl: c.driveFileId
      ? `https://drive.google.com/uc?export=download&id=${c.driveFileId}`
      : c.imageUrl,
    verifyUrl: `https://projectathena.site/verify/${c.credentialId}`,
  };
}

async function sendOtpEmail(toEmail: string, recipientName: string, otp: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Project Athena <official@projectathena.site>";

  if (!apiKey) {
    console.log(`[OTP SIMULATION] Email OTP for ${toEmail}: ${otp}`);
    return { ok: true };
  }

  const html = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0714; color: #f7f3ec; padding: 32px 16px;">
  <div style="max-width: 560px; margin: 0 auto; background-color: #140b24; border: 2px solid #dfd3b8; padding: 28px;">
    <p style="margin: 0 0 8px; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #dfd3b8; font-weight: 700;">
      Project Athena • Official Credential Verification
    </p>
    <h1 style="margin: 0 0 14px; font-size: 22px; color: #f7f3ec;">
      Your Certificate Verification Code
    </h1>
    <p style="margin: 0 0 18px; font-size: 14px; color: #dfd8cc; line-height: 1.6;">
      Hi <strong>${recipientName}</strong>,<br />
      Use the 6-digit verification code below to unlock and claim your official <strong>Athena Summit 2026</strong> certificate and verified credential link:
    </p>
    <div style="margin: 22px 0; text-align: center; background-color: #0b0714; border: 2px solid #dfd3b8; padding: 18px;">
      <span style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 34px; font-weight: 900; letter-spacing: 0.35em; color: #dfd3b8;">
        ${otp}
      </span>
    </div>
    <p style="margin: 0 0 10px; font-size: 12px; color: #b7ab9a;">
      This code expires in <strong>10 minutes</strong>. If you did not request this code, you can safely ignore this email.
    </p>
    <p style="margin: 18px 0 0; font-size: 12px; color: #9c8f7e; border-top: 1px solid rgba(255,255,255,0.12); padding-top: 12px;">
      Project Athena Secretariat • <a href="https://projectathena.site/certificates" style="color: #dfd3b8;">projectathena.site/certificates</a>
    </p>
  </div>
</div>
  `.trim();

  const text = `Hi ${recipientName},\n\nYour 6-digit verification code to claim your official Project Athena Summit 2026 certificate is: ${otp}\n\nThis code expires in 10 minutes.\n\nProject Athena Secretariat`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from,
      to: [toEmail],
      subject: `${otp} is your Project Athena Certificate Verification Code`,
      html,
      text,
    }),
  });

  if (!res.ok) {
    const errJson = await res.json().catch(() => ({}));
    return { ok: false, error: errJson.message || "Failed to send verification email" };
  }
  return { ok: true };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body as { action?: string };

    if (action === "request_otp") {
      const identifier = String(body.identifier || "").trim();
      if (!identifier) {
        return NextResponse.json(
          { error: "Please enter your registered Email address or Reg ID (e.g. ATH-SUMMIT-111)." },
          { status: 400 }
        );
      }

      const matched = findCertificatesByIdentifier(identifier);
      if (matched.length === 0) {
        // Check if they are a registered Athena Summit delegate waiting for Participation Certificates
        try {
          const regs = await readRegistrations({ includeScreenshots: false });
          const q = identifier.toLowerCase();
          const isRegisteredDelegate = regs.some(
            (r) =>
              r.eventSlug === "athena-summit" &&
              r.status !== "rejected" &&
              (r.email.toLowerCase() === q || r.id.toLowerCase() === q)
          );
          if (isRegisteredDelegate) {
            return NextResponse.json(
              {
                error:
                  "Winner Certificates of Excellence are live now! Participation Certificates for all delegates are being finalized and will be released shortly — please check back soon.",
                pendingRelease: true,
              },
              { status: 404 }
            );
          }
        } catch {
          // Non-fatal fallback
        }

        return NextResponse.json(
          {
            error:
              "No released certificate matched that Email or Reg ID. Currently, Award Winner certificates are live — Participation certificates will be released shortly.",
          },
          { status: 404 }
        );
      }

      const primary = matched[0];
      const otp = String(crypto.randomInt(100000, 1000000));
      const emailRes = await sendOtpEmail(primary.email, primary.recipientName, otp);

      if (!emailRes.ok) {
        return NextResponse.json(
          { error: emailRes.error || "Unable to send verification code right now. Please try again." },
          { status: 502 }
        );
      }

      const challengeToken = signChallenge({
        email: primary.email.toLowerCase(),
        otpHash: hashOtp(primary.email, otp),
        exp: Date.now() + OTP_TTL_MS,
      });

      return NextResponse.json({
        success: true,
        maskedEmail: maskEmail(primary.email),
        recipientName: primary.recipientName,
        challengeToken,
        expiresInMinutes: 10,
      });
    }

    if (action === "verify_otp") {
      const challengeToken = String(body.challengeToken || "").trim();
      const otp = String(body.otp || "").trim();

      if (!challengeToken || !/^\d{6}$/.test(otp)) {
        return NextResponse.json(
          { error: "Please enter the valid 6-digit verification code sent to your email." },
          { status: 400 }
        );
      }

      const payload = verifyChallenge(challengeToken);
      if (!payload) {
        return NextResponse.json(
          { error: "Invalid verification session. Please request a new code." },
          { status: 400 }
        );
      }

      if (Date.now() > payload.exp) {
        return NextResponse.json(
          { error: "This verification code has expired. Please request a new code." },
          { status: 400 }
        );
      }

      const candidateHash = hashOtp(payload.email, otp);
      if (!crypto.timingSafeEqual(Buffer.from(candidateHash), Buffer.from(payload.otpHash))) {
        return NextResponse.json(
          { error: "Incorrect verification code. Please check your email and try again." },
          { status: 401 }
        );
      }

      const certs = findCertificatesByIdentifier(payload.email).map(sanitizeCertForClient);
      return NextResponse.json({
        success: true,
        certificates: certs,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("POST /api/certificates/otp error:", error);
    return NextResponse.json(
      { error: "Something went wrong while processing your request." },
      { status: 500 }
    );
  }
}
