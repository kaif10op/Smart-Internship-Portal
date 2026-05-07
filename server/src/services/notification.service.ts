import nodemailer from 'nodemailer';
import { env } from '../config/env';

/**
 * Notification Service
 * Sends email notifications. Falls back to console logging if SMTP not configured.
 */

let transporter: nodemailer.Transporter | null = null;

// Initialize transporter if SMTP is configured
if (env.SMTP_HOST && env.SMTP_USER) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

const sendEmail = async (options: EmailOptions): Promise<void> => {
  if (transporter) {
    try {
      await transporter.sendMail({
        from: env.SMTP_FROM,
        ...options,
      });
      console.log(`📧 Email sent to ${options.to}: ${options.subject}`);
    } catch (error) {
      console.error('❌ Email send failed:', error);
    }
  } else {
    // Console fallback for development
    console.log(`📧 [DEV EMAIL] To: ${options.to} | Subject: ${options.subject}`);
  }
};

// ---- Notification Templates ----

export const notifyApplicationSubmitted = async (
  companyEmail: string,
  studentName: string,
  internshipTitle: string
): Promise<void> => {
  await sendEmail({
    to: companyEmail,
    subject: `New Application: ${studentName} applied for ${internshipTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 24px; border-radius: 12px 12px 0 0;">
          <h2 style="color: white; margin: 0;">📋 New Application Received</h2>
        </div>
        <div style="padding: 24px; background: #f8fafc; border-radius: 0 0 12px 12px;">
          <p><strong>${studentName}</strong> has applied for the position of <strong>${internshipTitle}</strong>.</p>
          <p>Log in to your dashboard to review the application.</p>
          <a href="${env.CLIENT_URL}/company/applicants" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 8px; margin-top: 16px;">View Application</a>
        </div>
      </div>
    `,
  });
};

export const notifyApplicationStatusChanged = async (
  studentEmail: string,
  internshipTitle: string,
  status: string
): Promise<void> => {
  const statusColors: Record<string, string> = {
    reviewed: '#f59e0b',
    shortlisted: '#3b82f6',
    accepted: '#10b981',
    rejected: '#ef4444',
  };

  await sendEmail({
    to: studentEmail,
    subject: `Application Update: ${internshipTitle} - ${status.toUpperCase()}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 24px; border-radius: 12px 12px 0 0;">
          <h2 style="color: white; margin: 0;">📢 Application Status Update</h2>
        </div>
        <div style="padding: 24px; background: #f8fafc; border-radius: 0 0 12px 12px;">
          <p>Your application for <strong>${internshipTitle}</strong> has been updated.</p>
          <p>Status: <span style="padding: 4px 12px; border-radius: 20px; color: white; background: ${statusColors[status] || '#6b7280'};">${status.toUpperCase()}</span></p>
          <a href="${env.CLIENT_URL}/student/applications" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 8px; margin-top: 16px;">View Details</a>
        </div>
      </div>
    `,
  });
};

export const notifyInternshipApproval = async (
  companyEmail: string,
  internshipTitle: string,
  approved: boolean
): Promise<void> => {
  await sendEmail({
    to: companyEmail,
    subject: `Internship ${approved ? 'Approved' : 'Rejected'}: ${internshipTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, ${approved ? '#10b981' : '#ef4444'}, ${approved ? '#059669' : '#dc2626'}); padding: 24px; border-radius: 12px 12px 0 0;">
          <h2 style="color: white; margin: 0;">${approved ? '✅' : '❌'} Internship ${approved ? 'Approved' : 'Rejected'}</h2>
        </div>
        <div style="padding: 24px; background: #f8fafc; border-radius: 0 0 12px 12px;">
          <p>Your internship posting "<strong>${internshipTitle}</strong>" has been ${approved ? 'approved and is now live' : 'rejected by an administrator'}.</p>
          ${approved ? `<a href="${env.CLIENT_URL}/company/dashboard" style="display: inline-block; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 8px; margin-top: 16px;">View Dashboard</a>` : '<p>Please contact admin for more details.</p>'}
        </div>
      </div>
    `,
  });
};
