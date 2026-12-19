import { PASSWORD_RESET_TTL } from "@/configs/auth/auth.config.ts"
import { logger } from "@/utils/logger.util.ts"

import { Resend } from "resend"

/** Default fallback sender address when EMAIL_FROM is not configured. */
const DEFAULT_EMAIL_FROM = "noreply@smartpcstore.id.vn"
/** Default fallback frontend origin when CLIENT_URL is not configured. */
const DEFAULT_CLIENT_URL = "http://localhost:5173"
/** Password reset expiry in whole minutes derived from PASSWORD_RESET_TTL. */
const PASSWORD_RESET_MINUTES = Math.max(1, Math.round(PASSWORD_RESET_TTL / 60_000))

/**
 * Provides transactional email delivery via the Resend SDK without logging sensitive secrets.
 *
 * @pattern Adapter
 * @layer   Infrastructure
 */
export class EmailUtil {
  /**
   * Sends a password reset link email to the requested recipient.
   * Falls back to a safe no-op mock when `RESEND_API_KEY` is unset (never logs raw tokens).
   *
   * @param to - Recipient email address.
   * @param token - One-time hexadecimal password reset token.
   * @returns Resend SDK delivery response or a mock marker when API key is absent.
   */
  static async sendResetPasswordEmail(to: string, token: string): Promise<unknown> {
    const apiKey = process.env.RESEND_API_KEY
    const clientUrl = process.env.CLIENT_URL || DEFAULT_CLIENT_URL
    const from = process.env.EMAIL_FROM || DEFAULT_EMAIL_FROM
    const resetUrl = `${clientUrl}/reset-password?token=${token}`

    if (!apiKey) {
      logger.warn("RESEND_API_KEY missing; password reset email skipped in mock mode.")
      return {
        mocked: true,
        message: "RESEND_API_KEY missing; email delivery skipped.",
      }
    }

    const resend = new Resend(apiKey)
    return resend.emails.send({
      from: `DevCore ERP <${from}>`,
      to,
      subject: "Password Reset Request",
      html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #333;">Password Reset Request</h2>
            <p>You requested a password reset for your <b>DevCore ERP</b> account.</p>
            <p>Please click the button below to set a new password:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
            </div>
            <p>This link will expire in <strong>${PASSWORD_RESET_MINUTES} minutes</strong>.</p>
            <p style="color: #777; font-size: 14px;">If you did not request this, please ignore this email and your password will remain unchanged.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="color: #999; font-size: 12px;">Alternatively, copy and paste this link into your browser:</p>
            <p style="color: #999; font-size: 12px; word-break: break-all;">${resetUrl}</p>
          </div>
        `,
    })
  }

  /**
   * Sends a security alert when an employee account is temporarily locked after repeated failures.
   *
   * @param to - Recipient email address.
   * @param data - Lockout summary including employee name, unlock timestamp, and failure count.
   * @returns Resend SDK delivery response or a mock marker when API key is absent.
   */
  static async sendAccountLockedEmail(
    to: string,
    data: {
      fullName: string
      lockedUntil: Date
      failedAttempts: number
    },
  ): Promise<unknown> {
    const apiKey = process.env.RESEND_API_KEY
    const from = process.env.EMAIL_FROM || DEFAULT_EMAIL_FROM
    const lockExpiryStr = data.lockedUntil.toISOString()

    if (!apiKey) {
      logger.warn("RESEND_API_KEY missing; account locked alert skipped in mock mode.")
      return { mocked: true }
    }

    const resend = new Resend(apiKey)
    return resend.emails.send({
      from: `DevCore Security <${from}>`,
      to,
      subject: "Security Alert: Account Temporarily Locked",
      html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ffcccc; border-radius: 10px;">
            <h2 style="color: #d9534f;">Security Alert</h2>
            <p>Hello <strong>${data.fullName}</strong>,</p>
            <p>Your account has been temporarily locked due to <strong>${data.failedAttempts}</strong> consecutive failed login attempts.</p>
            <p>For your security, you will not be able to log in until:</p>
            <div style="text-align: center; margin: 30px 0; padding: 15px; background-color: #f9f9f9; border-radius: 5px; font-size: 18px; font-weight: bold; color: #333;">
              ${lockExpiryStr}
            </div>
            <p>If you did not attempt these logins, please contact your system administrator immediately.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="color: #999; font-size: 12px;">This is an automated security notification from <b>DevCore ERP</b>.</p>
          </div>
        `,
    })
  }

  /**
   * Sends initial onboarding login credentials to a newly provisioned employee.
   * Never prints plaintext credentials to server logs when API delivery is mocked.
   *
   * @param to - Recipient email address.
   * @param username - Assigned login username.
   * @param password - Temporary initial password.
   * @returns Resend SDK delivery response or a mock marker when API key is absent.
   */
  static async sendNewEmployeeCredentialsEmail(
    to: string,
    username: string,
    password: string,
  ): Promise<unknown> {
    const apiKey = process.env.RESEND_API_KEY
    const clientUrl = process.env.CLIENT_URL || DEFAULT_CLIENT_URL
    const from = process.env.EMAIL_FROM || DEFAULT_EMAIL_FROM

    if (!apiKey) {
      logger.warn("RESEND_API_KEY missing; new employee credentials email skipped in mock mode.")
      return {
        mocked: true,
        message: "RESEND_API_KEY missing; email delivery skipped.",
      }
    }

    const resend = new Resend(apiKey)
    return resend.emails.send({
      from: `DevCore ERP <${from}>`,
      to,
      subject: "Welcome to DevCore ERP - Your Account Credentials",
      html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #333;">Welcome to DevCore ERP</h2>
            <p>Hello,</p>
            <p>Your account has been successfully created. Below are your login credentials to access the system:</p>
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0; font-family: monospace; font-size: 16px;">
              <p style="margin: 5px 0;"><strong>Username:</strong> ${username}</p>
              <p style="margin: 5px 0;"><strong>Password:</strong> ${password}</p>
            </div>
            <p>For security reasons, we recommend changing your password after your first login.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${clientUrl}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Login to DevCore ERP</a>
            </div>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="color: #999; font-size: 12px;">This is an automated notification from <b>DevCore ERP</b>.</p>
          </div>
        `,
    })
  }
}
