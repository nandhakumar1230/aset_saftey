import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

export type MailAttachment = {
  filename: string;
  content?: Buffer | string;
  path?: string;
  contentType?: string;
};

export type SendMailOptions = {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  replyTo?: string;
  attachments?: MailAttachment[];
};

export type SendMailResult = {
  success: boolean;
  messageId?: string;
  error?: string;
};

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASSWORD &&
      process.env.SMTP_HOST !== "smtp.example.com"
  );
}

let cachedTransporter: Transporter | null = null;

export function getSmtpTransporter(): Transporter {
  if (!cachedTransporter) {
    const host = process.env.SMTP_HOST || "localhost";
    const port = Number(process.env.SMTP_PORT || 587);
    const secure = process.env.SMTP_SECURE === "true" || port === 465;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASSWORD;

    cachedTransporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: user ? { user, pass } : undefined,
      tls: {
        rejectUnauthorized: process.env.NODE_ENV === "production",
      },
    });
  }
  return cachedTransporter;
}

/**
 * Sends an email using SMTP credentials configured in .env.
 */
export async function sendMail(options: SendMailOptions): Promise<SendMailResult> {
  if (!isSmtpConfigured()) {
    console.warn(
      "[mail] SMTP is not fully configured. Please set SMTP_HOST, SMTP_USER, and SMTP_PASSWORD in .env."
    );
    return { success: false, error: "SMTP not configured" };
  }

  try {
    const fromName = process.env.SMTP_FROM_NAME || "ASET College Admissions";
    const fromEmail =
      process.env.SMTP_FROM_EMAIL ||
      process.env.SMTP_USER ||
      "admissions@asetsafety.ac.in";
    const from = `"${fromName}" <${fromEmail}>`;

    const client = getSmtpTransporter();
    const info = await client.sendMail({
      from,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
      replyTo: options.replyTo,
      attachments: options.attachments,
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[mail] SMTP sending failed:", msg);
    return { success: false, error: msg };
  }
}
