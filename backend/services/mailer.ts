/**
 * For sending e-mail notifications via SMTP, using "nodemailer"
 *
 * Potential use cases:
 * - New Registration for Admins to review
 * - Password Reset
 * - 2FA / Email verification
 * - Notifications of new photo uploads
 * 
 * Created by @aubinspitzer for aubin-mailer branch but he accidentally pushed to main instead >:|
 */

import "dotenv/config";
import nodemailer, { type Transporter } from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport/index.js";
import { db } from "./db.js";

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASSWORD = process.env.SMTP_PASSWORD;
const SMTP_SENDER =
  process.env.SMTP_SENDER || `"CrowdSurf" <no-reply@localhost>`;

let testMode = false;

//The info you must pass into .send() when sending a message.
export type EmailData = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
};

const mailer = await createEmailTransport();

/**
 * Initializes the SMTP client with SMTP credentials if available,
 * or an ethereal connection for testing (no creds required).
 *
 * @returns A nodemailer Transporter, which can send mail with .sendMail()
 */
async function createEmailTransport(): Promise<Transporter> {
  if (!(SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASSWORD) || testMode) {
    testMode = true;

    const testAccount = await nodemailer.createTestAccount();

    // Example from: https://nodemailer.com/guides/testing-with-ethereal
    return nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: parseInt(SMTP_PORT),
    secure: true,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASSWORD,
    },
  } as SMTPTransport.Options);
}

function logPrefix(): string {
  return testMode ? "Mailer (Test Mode) >" : "Mailer >";
}

/**
 * Returns all users with the ADMIN role, e.g. as recipients for signup notifications.
 */
export async function getAdminRecipients() {
  return db.user.findMany({
    where: { role: "ADMIN" },
    select: { email: true, username: true },
  });
}

const helpers = {
  /**
   * Sends an email via the SMTP client, with pre-configured from address and logs it.
   * If in test mode, a URL will be logged to view the sent e-mail.
   *
   * @param data the message data you want to send, see <EmailData>
   */
  send: async (data: EmailData) => {
    const info: SMTPTransport.SentMessageInfo = await mailer.sendMail({
      from: SMTP_SENDER,
      ...data,
    });

    console.log(`${logPrefix()} Sent email: ${info.messageId}`);
    if (testMode) {
      console.log(
        `${logPrefix()} View email: ${nodemailer.getTestMessageUrl(info)}`,
      );
    }
  },
  /**
   * Sends a test message using the active mail client
   *
   * @param recipient E-mail address you'd like to send a test message to
   */
  test: async (recipient: string) => {
    helpers.send({
      to: recipient,
      subject: "Hello World",
      text: "Sending email from CrowdSurf works!",
      html: "<p>Sending email from <em>CrowdSurf</em> <b>works!</b></p>",
    });
  },
};

export default helpers;
