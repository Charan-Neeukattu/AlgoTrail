import nodemailer from 'nodemailer';
import type { AppEnv } from '../config/env';
import type { OtpPurpose } from '../models';

export class EmailNotConfiguredError extends Error {
  public readonly code = 'EMAIL_NOT_CONFIGURED';
  constructor(message: string) {
    super(message);
  }
}

export interface SendOtpEmailParams {
  to: string;
  name: string;
  otp: string;
  purpose: OtpPurpose;
  expiryMinutes: number;
}

export interface EmailSender {
  readonly providerName: string;
  isConfigured(): boolean;
  sendOtpEmail(params: SendOtpEmailParams): Promise<void>;
}

function buildOtpEmailContent(params: SendOtpEmailParams): {
  subject: string;
  text: string;
  html: string;
} {
  const isReset = params.purpose === 'password_reset';
  const subject = isReset
    ? 'AlgoTrail — Password Recovery Code'
    : 'AlgoTrail — Verify Your Email Address';
  const actionText = isReset
    ? 'reset your AlgoTrail password'
    : 'verify your email address and activate your AlgoTrail account';

  const text = [
    `Hi ${params.name || 'Learner'},`,
    '',
    `Use this 6-digit verification code to ${actionText}:`,
    '',
    `    ${params.otp}`,
    '',
    `This code expires in ${params.expiryMinutes} minutes. Do not share it with anyone.`,
    '',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #202923; background: #F7F8F4;">
      <div style="background: #FFFFFF; border: 1px solid #DEE5DF; border-radius: 12px; padding: 24px;">
        <h2 style="margin: 0 0 8px; color: #245C46; font-size: 18px;">AlgoTrail</h2>
        <p style="margin: 0 0 16px; font-size: 14px; color: #4A5A50;">
          Hi ${params.name || 'Learner'}, use the 6-digit verification code below to ${actionText}:
        </p>
        <div style="margin: 20px 0; padding: 14px; text-align: center; background: #F7F8F4; border: 1px solid #DEE5DF; border-radius: 8px; font-family: 'JetBrains Mono', monospace; font-size: 28px; font-weight: 700; letter-spacing: 8px; color: #202923;">
          ${params.otp}
        </div>
        <p style="margin: 0; font-size: 12px; color: #718078;">
          This code expires in ${params.expiryMinutes} minutes and can only be used once. If you did not request this, you can ignore this email.
        </p>
      </div>
    </div>
  `;

  return { subject, text, html };
}

export class ConfiguredEmailSender implements EmailSender {
  public readonly providerName: string;

  constructor(private readonly env: AppEnv) {
    this.providerName = env.EMAIL_PROVIDER;
  }

  public isConfigured(): boolean {
    if (this.env.EMAIL_PROVIDER === 'resend') {
      return Boolean(
        this.env.RESEND_API_KEY?.trim() &&
          this.env.RESEND_FROM?.trim() &&
          !this.env.RESEND_API_KEY.includes('your-')
      );
    }
    if (this.env.EMAIL_PROVIDER === 'brevo') {
      return Boolean(
        this.env.BREVO_API_KEY?.trim() &&
          (this.env.BREVO_FROM?.trim() || this.env.SMTP_USER?.trim())
      );
    }
    return Boolean(
      this.env.SMTP_HOST?.trim() &&
        this.env.SMTP_USER?.trim() &&
        this.env.SMTP_PASS?.trim()
    );
  }

  public async sendOtpEmail(params: SendOtpEmailParams): Promise<void> {
    if (!this.isConfigured()) {
      if (this.env.EMAIL_PROVIDER === 'resend') {
        throw new EmailNotConfiguredError(
          'Email OTP service is not configured. Set RESEND_API_KEY and RESEND_FROM in your .env file (or switch EMAIL_PROVIDER=brevo or smtp).'
        );
      }
      if (this.env.EMAIL_PROVIDER === 'brevo') {
        throw new EmailNotConfiguredError(
          'Brevo email service is not configured. Set BREVO_API_KEY and BREVO_FROM in your environment variables.'
        );
      }
      throw new EmailNotConfiguredError(
        'SMTP email service is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS, and SMTP_FROM in your .env file.'
      );
    }

    const { subject, text, html } = buildOtpEmailContent(params);

    if (this.env.EMAIL_PROVIDER === 'brevo') {
      const senderRaw = (this.env.BREVO_FROM ?? this.env.SMTP_USER ?? '').trim();
      const angleMatch = senderRaw.match(/^(.*)<([^>]+)>$/);
      const senderName = angleMatch ? angleMatch[1]!.trim().replace(/^"|"$/g, '') : 'AlgoTrail';
      const senderEmail = angleMatch ? angleMatch[2]!.trim() : senderRaw;

      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': this.env.BREVO_API_KEY!.trim(),
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: senderName || 'AlgoTrail', email: senderEmail },
          to: [{ email: params.to, name: params.name || 'Learner' }],
          subject,
          textContent: text,
          htmlContent: html,
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        throw new Error(`Brevo API error (${response.status}): ${errBody.slice(0, 240)}`);
      }
      return;
    }

    if (this.env.EMAIL_PROVIDER === 'resend') {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: this.env.RESEND_FROM,
          to: [params.to],
          subject,
          text,
          html,
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        throw new Error(`Resend API error (${response.status}): ${errBody.slice(0, 240)}`);
      }
      return;
    }

    const transporter = nodemailer.createTransport({
      host: this.env.SMTP_HOST,
      port: this.env.SMTP_PORT ?? 587,
      secure: (this.env.SMTP_PORT ?? 587) === 465,
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
      auth: {
        user: this.env.SMTP_USER,
        pass: this.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: this.env.SMTP_FROM ?? this.env.SMTP_USER,
      to: params.to,
      subject,
      text,
      html,
    });
  }
}
