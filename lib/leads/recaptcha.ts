import "server-only";

export type RecaptchaCheckResult =
  | { ok: true }
  | { ok: false; status: 422 | 503; error: string };

/**
 * Verifies a Google reCAPTCHA token on the server when RECAPTCHA_SECRET_KEY is configured.
 * If no secret key is configured (e.g. local dev without keys), skips verification.
 */
export async function verifyRecaptchaToken(token: unknown): Promise<RecaptchaCheckResult> {
  const secret = process.env.RECAPTCHA_SECRET_KEY?.trim() ?? "";
  if (!secret) {
    return { ok: true };
  }

  const clean = typeof token === "string" ? token.trim().slice(0, 4096) : "";
  if (!clean) {
    return { ok: false, status: 422, error: "Please complete the reCAPTCHA check." };
  }

  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: clean }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      return { ok: false, status: 503, error: "Verification is temporarily unavailable. Please try again later." };
    }
    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return { ok: false, status: 422, error: "The reCAPTCHA check failed. Please try again." };
    }
    return { ok: true };
  } catch {
    return { ok: false, status: 503, error: "Verification is temporarily unavailable. Please try again later." };
  }
}
