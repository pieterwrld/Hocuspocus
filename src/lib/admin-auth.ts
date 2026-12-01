import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "hf_beheer";
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

/** Without a password set, nobody gets in. */
export const adminConfigured = () => Boolean(process.env.ADMIN_PASSWORD);

function secret(): string {
  return process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || "";
}

function sign(expiry: number): string {
  return createHmac("sha256", secret()).update(String(expiry)).digest("hex");
}

/** Length-safe constant-time compare: differing lengths are simply not equal. */
function sameSecret(a: string, b: string): boolean {
  const left = Buffer.from(a, "utf8");
  const right = Buffer.from(b, "utf8");
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function passwordMatches(submitted: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return sameSecret(submitted, expected);
}

export async function isAuthed(): Promise<boolean> {
  if (!adminConfigured()) return false;

  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;

  const [expiryPart, signature] = raw.split(".");
  const expiry = Number(expiryPart);
  if (!Number.isFinite(expiry) || expiry < Date.now()) return false;
  if (!signature) return false;

  return sameSecret(signature, sign(expiry));
}

export async function createSession(): Promise<void> {
  const expiry = Date.now() + MAX_AGE_SECONDS * 1000;
  (await cookies()).set(COOKIE, `${expiry}.${sign(expiry)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

/** Guards a page; sends anyone without a valid session to the login screen. */
export async function requireAuth(): Promise<void> {
  if (!(await isAuthed())) redirect("/beheer/login");
}
