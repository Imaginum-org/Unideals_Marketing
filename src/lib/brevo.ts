import fs from "fs";
import path from "path";

import { LAUNCH_DATE } from "./launch";

export const SUPPORT_EMAIL = "unideals.support@gmail.com";

const EMAIL_ASSET_BASE_URL =(process.env.EMAIL_ASSET_BASE_URL || "https://www.unideals.in").replace(/\/$/, "");

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface EmailOptions {
  email: string;
  name?: string;
  isBrowserPreview?: boolean;
}

/**
 * Records captured email into a persistent local CSV list for marketing.
 * Safely handles serverless environments (e.g. Vercel) where root filesystem is read-only.
 */
function recordWaitlistContactLocally(email: string, name?: string) {
  try {
    const dir = process.env.VERCEL
      ? path.join("/tmp", "data")
      : path.join(process.cwd(), "data");

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const csvPath = path.join(dir, "waitlist.csv");
    if (!fs.existsSync(csvPath)) {
      fs.writeFileSync(csvPath, "Email,Name,Timestamp\n", "utf8");
    }
    const timestamp = new Date().toISOString();
    const line = `"${email}","${name || "Student"}","${timestamp}"\n`;
    fs.appendFileSync(csvPath, line, "utf8");
  } catch (err) {
    // Non-fatal: Brevo contact list is the primary persistent storage
    console.warn("[Waitlist Local Backup Notice]", err);
  }
}

/**
 * Production welcome email for waitlist signups.
 * - Table-based, inline-styled layout that renders in Gmail, Outlook, Apple Mail
 * - 560px card on a neutral canvas, fluid on mobile
 * - Hidden preheader, bulletproof CTA button, plain footer with reason-for-receiving
 */
export function getWelcomeEmailHtml({
  name,
  isBrowserPreview = false,
}: EmailOptions): string {
  // Escape user-supplied text so it cannot inject markup into the email
  const firstName = name && name.trim() ? escapeHtml(name.trim().slice(0, 60)) : "";
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";

  // Brevo's transactional API does not support inline "cid:" images, so live
  // emails load images from the deployed site.
  const assetBase = isBrowserPreview ? "" : EMAIL_ASSET_BASE_URL;
  const logoSrc = `${assetBase}/logo-u-blue-email.png`;
  const igSrc = `${assetBase}/social/instagram.png`;
  const xSrc = `${assetBase}/social/x.png`;
  const ytSrc = `${assetBase}/social/youtube.png`;

  const launchDate = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(LAUNCH_DATE);

  const shareUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "I just joined the Unideals early access list - the student marketplace for our campus. Join here: https://www.unideals.in/"
    );

  const font =
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

  const step = (n: number, title: string, body: string) => `
                <tr>
                  <td valign="top" width="36" style="padding: 0 0 18px 0;">
                    <div style="width: 24px; height: 24px; border-radius: 12px; background-color: #eef0ff; color: #3838ec; font-family: ${font}; font-size: 12px; font-weight: 700; line-height: 24px; text-align: center;">${n}</div>
                  </td>
                  <td valign="top" style="padding: 0 0 18px 0; font-family: ${font};">
                    <p style="margin: 0 0 2px 0; font-size: 15px; font-weight: 600; color: #0f172a; line-height: 24px;">${title}</p>
                    <p style="margin: 0; font-size: 14px; color: #64748b; line-height: 21px;">${body}</p>
                  </td>
                </tr>`;

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>You're on the Unideals waitlist</title>
  <style type="text/css">
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; }
    table { border-collapse: collapse !important; }
    body { margin: 0 !important; padding: 0 !important; width: 100% !important; }
    a { color: #3838ec; }
    @media only screen and (max-width: 600px) {
      .wrapper { padding: 16px 12px !important; }
      .card-pad { padding: 28px 22px !important; }
      .h1 { font-size: 24px !important; line-height: 31px !important; }
      .btn a { display: block !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f5f7;">
  <!-- Preheader: shown in the inbox preview line, hidden in the email body -->
  <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all; font-size: 1px; line-height: 1px; color: #f4f5f7; opacity: 0;">
    Your spot is saved. Unideals launches on ${launchDate} - here's what happens next.
    &#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f4f5f7;">
    <tr>
      <td align="center" class="wrapper" style="padding: 40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; width: 100%;">

          <!-- Brand -->
          <tr>
            <td style="padding: 0 4px 20px 4px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td valign="middle" style="padding-right: 10px;">
                    <img src="${logoSrc}" alt="Unideals" width="22" height="32" style="display: block; width: 22px; height: 32px;" />
                  </td>
                  <td valign="middle" style="font-family: ${font}; font-size: 18px; font-weight: 700; color: #0f172a; letter-spacing: -0.02em;">
                    unideals
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td class="card-pad" style="background-color: #ffffff; border: 1px solid #e6e8ec; border-radius: 12px; padding: 40px 40px 36px 40px; font-family: ${font};">

              <p style="margin: 0 0 12px 0; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #3838ec;">
                Early access confirmed
              </p>

              <h1 class="h1" style="margin: 0 0 20px 0; font-size: 26px; line-height: 34px; font-weight: 700; color: #0f172a; letter-spacing: -0.02em;">
                You're on the list.
              </h1>

              <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 24px; color: #334155;">
                ${greeting}
              </p>
              <p style="margin: 0 0 28px 0; font-size: 15px; line-height: 24px; color: #334155;">
                Thanks for joining the Unideals waitlist. Unideals is the marketplace for your campus, where students buy, sell and trade textbooks, electronics, hostel essentials and event tickets with verified peers.
              </p>

              <!-- Launch date -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 32px 0;">
                <tr>
                  <td style="background-color: #f8f9fb; border: 1px solid #eceef2; border-radius: 10px; padding: 18px 20px;">
                    <p style="margin: 0 0 4px 0; font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #64748b;">Campus launch</p>
                    <p style="margin: 0; font-size: 20px; line-height: 28px; font-weight: 700; color: #0f172a; letter-spacing: -0.01em;">${launchDate}</p>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 16px 0; font-size: 15px; font-weight: 600; color: #0f172a;">What happens next</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 12px 0;">
                ${step(1, "Your spot is saved", "No further action needed. You're in line for early access.")}
                ${step(2, "We'll email you at launch", "You'll get one email the moment Unideals opens at your campus.")}
                ${step(3, "Start listing and buying", "Sign in with your university email and trade with verified students.")}
              </table>

              <!-- CTA -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btn" style="margin: 0 0 16px 0;">
                <tr>
                  <td align="center" style="border-radius: 8px; background-color: #3838ec;">
                    <a href="${shareUrl}" target="_blank" style="display: inline-block; padding: 13px 24px; font-family: ${font}; font-size: 15px; font-weight: 600; line-height: 20px; color: #ffffff; text-decoration: none; border-radius: 8px;">
                      Invite friends on WhatsApp
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin: 0 0 32px 0; font-size: 13px; line-height: 20px; color: #64748b;">
                The more students from your campus join, the more there is to find on day one.
              </p>

              <p style="margin: 0; padding-top: 24px; border-top: 1px solid #eceef2; font-size: 15px; line-height: 24px; color: #334155;">
                See you at launch,<br />
                <span style="font-weight: 600; color: #0f172a;">Team Unideals</span>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding: 28px 16px 0 16px; font-family: ${font};">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 auto 16px auto;">
                <tr>
                  <td style="padding: 0 8px;"><a href="https://www.instagram.com/unidealsdotin/" target="_blank"><img src="${igSrc}" alt="Instagram" width="20" height="20" style="display: block; width: 20px; height: 20px; opacity: 0.7;" /></a></td>
                  <td style="padding: 0 8px;"><a href="https://x.com/unidealsdotin" target="_blank"><img src="${xSrc}" alt="X" width="20" height="20" style="display: block; width: 20px; height: 20px; opacity: 0.7;" /></a></td>
                  <td style="padding: 0 8px;"><a href="https://www.youtube.com/@unidealsdotin" target="_blank"><img src="${ytSrc}" alt="YouTube" width="20" height="20" style="display: block; width: 20px; height: 20px; opacity: 0.7;" /></a></td>
                </tr>
              </table>
              <p style="margin: 0 0 6px 0; font-size: 12px; line-height: 18px; color: #94a3b8;">
                You're receiving this because you joined the waitlist at <a href="https://www.unideals.in/" target="_blank" style="color: #64748b; text-decoration: underline;">unideals.in</a>.
              </p>
              <p style="margin: 0 0 6px 0; font-size: 12px; line-height: 18px; color: #94a3b8;">
                Questions? Just reply to this email or write to <a href="mailto:${SUPPORT_EMAIL}" style="color: #64748b; text-decoration: underline;">${SUPPORT_EMAIL}</a>.
              </p>
              <p style="margin: 0; font-size: 12px; line-height: 18px; color: #94a3b8;">
                &copy; ${LAUNCH_DATE.getFullYear()} Unideals
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Brevo API integration helper
 */
export async function addContactAndSendWelcome({
  email,
  name,
}: EmailOptions): Promise<{ success: boolean; message: string; simulated?: boolean }> {
  // 1. Immediately store the contact locally in data/waitlist.csv for marketing export
  recordWaitlistContactLocally(email, name);

  const apiKey = process.env.BREVO_API_KEY;
  const listId = process.env.BREVO_LIST_ID
    ? parseInt(process.env.BREVO_LIST_ID, 10)
    : 5;
  // The sender must be verified in Brevo (Senders, Domains & Dedicated IPs).
  // Default is the domain address; authenticate unideals.in in Brevo for it to deliver.
  // BREVO_SENDER_EMAIL in Vercel overrides this. Replies always go to SUPPORT_EMAIL.
  const senderEmail = process.env.BREVO_SENDER_EMAIL || "support@unideals.in";
  const senderName = process.env.BREVO_SENDER_NAME || "Unideals";

  // No API key: simulate locally, but in production fail loudly. Previously this
  // returned "success" on the live site, so users saw a confirmation but no email
  // was ever sent and the signup was not stored anywhere permanent.
  if (!apiKey || apiKey.startsWith("YOUR_")) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("BREVO_API_KEY is not configured on the server");
    }
    console.log(
      `[Brevo Mock] Stored contact ${email} locally. Set BREVO_API_KEY in .env.local for live delivery.`
    );
    return {
      success: true,
      message: "You're on the list! We've saved your spot.",
      simulated: true,
    };
  }

  // 2. Add / Update Contact in Brevo Contact List
  try {
    const contactPayload: Record<string, unknown> = {
      email,
      attributes: {
        FIRSTNAME: name || "Student",
      },
      updateEnabled: true,
    };

    if (listId && !isNaN(listId)) {
      contactPayload.listIds = [listId];
    }

    const contactRes = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(contactPayload),
    });

    if (!contactRes.ok) {
      // Log every failure (401 bad key / unauthorised IP, 400 bad list id, ...) so it shows in Vercel logs
      const errText = await contactRes.text().catch(() => "");
      console.error(`[Brevo] Contact add failed (${contactRes.status}):`, errText);
    }
  } catch (err) {
    console.error("[Brevo] Contact add request failed, proceeding to send email:", err);
  }

  // 3. Generate HTML (images use absolute hosted URLs, no attachments)
  const htmlContent = getWelcomeEmailHtml({ email, name, isBrowserPreview: false });
  const launchDate = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(LAUNCH_DATE);
  const textContent = [
    `Hi ${name?.trim() || "there"},`,
    "",
    "You're on the list. Thanks for joining the Unideals waitlist.",
    "",
    `Campus launch: ${launchDate}`,
    "",
    "What happens next:",
    "1. Your spot is saved. No further action needed.",
    "2. We'll email you the moment Unideals opens at your campus.",
    "3. Sign in with your university email and trade with verified students.",
    "",
    "Invite your friends: https://www.unideals.in/",
    "",
    "See you at launch,",
    "Team Unideals",
    "",
    `You're receiving this because you joined the waitlist at unideals.in. Questions? Reply to this email or write to ${SUPPORT_EMAIL}.`,
  ].join("\n");

  // 4. Send welcome email via Brevo Transactional API
  const emailRes = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: {
        name: senderName,
        email: senderEmail,
      },
      to: [
        {
          email,
          name: name || "Student",
        },
      ],
      replyTo: { email: SUPPORT_EMAIL, name: "Unideals Support" },
      subject: "You're on the Unideals waitlist",
      htmlContent,
      textContent,
      tags: ["waitlist-welcome"],
    }),
  });

  if (!emailRes.ok) {
    const errData = await emailRes.json().catch(() => ({}));
    throw new Error(
      `Brevo send failed (${emailRes.status}): ${errData.code || ""} ${errData.message || "unknown error"}`
    );
  }

  const sent = await emailRes.json().catch(() => ({}));
  console.log(`[Brevo] Welcome email accepted for ${email}, messageId=${sent.messageId ?? "n/a"}`);

  return {
    success: true,
    message: "You're on the list! We've sent a confirmation email.",
  };
}
