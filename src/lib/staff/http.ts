// Route-handler helpers for /api/staff/*.
import { NextResponse } from "next/server";
import { z } from "zod";
import { getMemberForSession } from "./db";
import { resolveSessionWith } from "./session";
import type { StaffMember } from "./types";

export const STAFF_EVENT_SLUGS = [
  "athena-masterclass",
  "athena-wsdc",
  "athena-summit",
  "mun-picnic",
] as const;

export type StaffGuard = { member: StaffMember; response?: undefined } | { member?: undefined; response: NextResponse };

export async function requireStaff(request: Request): Promise<StaffGuard> {
  try {
    const member = await resolveSessionWith(request, getMemberForSession);
    if (!member) return { response: jsonError("Please sign in.", 401) };
    return { member };
  } catch (error) {
    console.error("Staff session error:", error);
    return { response: jsonError("Staff dashboard is unavailable right now.", 503) };
  }
}

export function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export const forbidden = () => jsonError("You don't have permission to do that.", 403);
export const notFound = () => jsonError("Not found.", 404);

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function validationError(error: z.ZodError): NextResponse {
  const first = error.issues[0];
  const field = first?.path?.join(".") || "input";
  return jsonError(`Invalid ${field}: ${first?.message ?? "check the form"}`, 400);
}

export function serverError(label: string, error: unknown): NextResponse {
  console.error(`${label}:`, error);
  return jsonError("Something went wrong. Please try again.", 500);
}

// ---------- Shared schemas ----------

const optionalEvent = z
  .union([z.enum(STAFF_EVENT_SLUGS), z.literal(""), z.null()])
  .optional()
  .transform((v) => (v ? v : null));

const optionalDate = z
  .union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use YYYY-MM-DD"), z.literal(""), z.null()])
  .optional()
  .transform((v) => (v ? v : null));

export const taskCreateSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).optional().default(""),
  eventSlug: optionalEvent,
  assigneeId: z.string().uuid(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional().default("medium"),
  dueDate: optionalDate,
});

export const taskPatchSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(5000),
    eventSlug: optionalEvent,
    assigneeId: z.string().uuid(),
    priority: z.enum(["low", "medium", "high", "urgent"]),
    status: z.enum(["todo", "in_progress", "done"]),
    dueDate: optionalDate,
  })
  .partial()
  .strict();

export const commentSchema = z.object({ body: z.string().trim().min(1).max(2000) });

export const logCreateSchema = z.object({
  summary: z.string().trim().min(1).max(2000),
  hours: z.coerce.number().min(0).max(24),
  link: z
    .union([z.string().trim().url().max(500), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v ? v : null)),
  taskId: z
    .union([z.string().uuid(), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v ? v : null)),
  eventSlug: optionalEvent,
  workDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9._-]{2,32}$/, "2–32 lowercase letters, numbers, . _ -");

export const memberCreateSchema = z.object({
  username: usernameSchema,
  name: z.string().trim().min(1).max(100),
  role: z.enum(["secretariat", "head", "member"]),
  department: z.string().trim().min(1).max(60),
  title: z.string().trim().max(100).optional().default(""),
});

export const memberPatchSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    role: z.enum(["secretariat", "head", "member"]),
    department: z.string().trim().min(1).max(60),
    title: z.string().trim().max(100),
    active: z.boolean(),
    resetPasscode: z.literal(true),
  })
  .partial()
  .strict();

export function todayIso(): string {
  // Dates are tracked in India time (IST) since the whole team is there.
  return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}
