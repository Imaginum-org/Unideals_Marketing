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
 * Minimal SaaS layout: white canvas, 520px column, dark "early access pass" card.
 * - Table-based, inline-styled: renders in Gmail, Outlook, Apple Mail, Yahoo
 * - Only one image (the logo); everything else is live text, which helps deliverability
 * - Hidden preheader, bulletproof CTA (VML for Outlook), reason-for-receiving footer
 */
export function getWelcomeEmailHtml({
  email,
  name,
  isBrowserPreview = false,
}: EmailOptions): string {
  // Escape user-supplied text so it cannot inject markup into the email
  const firstName = name && name.trim() ? escapeHtml(name.trim().slice(0, 60)) : "";
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";
  const safeEmail = escapeHtml((email || "").slice(0, 120));

  // Brevo's transactional API does not support inline "cid:" images, so live
  // emails load the logo from the deployed site.
  const assetBase = isBrowserPreview ? "" : EMAIL_ASSET_BASE_URL;
  const logoSrc = `${assetBase}/logo-u-blue-email.png`;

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
    "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
  const mono = "'SF Mono', 'JetBrains Mono', Menlo, Consolas, 'Courier New', monospace";

  const step = (n: string, title: string, body: string, last = false) => {
    const rule = last ? "" : "border-bottom: 1px solid #f0f0f2;";
    return `
                <tr>
                  <td valign="top" width="44" style="padding: 18px 0; ${rule} font-family: ${mono}; font-size: 12px; line-height: 22px; color: #a1a1aa;">${n}</td>
                  <td valign="top" style="padding: 18px 0; ${rule} font-family: ${font};">
                    <p style="margin: 0 0 2px 0; font-size: 15px; font-weight: 600; line-height: 22px; color: #09090b; letter-spacing: -0.01em;">${title}</p>
                    <p style="margin: 0; font-size: 14px; line-height: 22px; color: #71717a;">${body}</p>
                  </td>
                </tr>`;
  };

  const footLink = (href: string, label: string) =>
    `<a href="${href}" target="_blank" style="color: #71717a; text-decoration: none;">${label}</a>`;
  const dot = `<span style="color: #d4d4d8; padding: 0 8px;">&middot;</span>`;

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="format-detection" content="telephone=no, date=no, address=no, email=no" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>You're on the Unideals waitlist</title>
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
  <style type="text/css">
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; }
    table { border-collapse: collapse !important; }
    body { margin: 0 !important; padding: 0 !important; width: 100% !important; }
    a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; }
    @media only screen and (max-width: 600px) {
      .wrapper { padding: 32px 20px 40px 20px !important; }
      .h1 { font-size: 30px !important; line-height: 36px !important; }
      .pass-pad { padding: 24px 22px !important; }
      .pass-date { font-size: 26px !important; line-height: 32px !important; }
      .btn, .btn td, .btn a { display: block !important; width: 100% !important; box-sizing: border-box; text-align: center !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff;">
  <!-- Preheader: shown in the inbox preview line, hidden in the email body -->
  <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all; font-size: 1px; line-height: 1px; color: #ffffff; opacity: 0;">
    Your early access spot is confirmed. Unideals opens on ${launchDate}.
    &#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff;">
    <tr>
      <td align="center" class="wrapper" style="padding: 56px 24px 56px 24px;">
        <!--[if mso]><table role="presentation" width="520" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 520px; width: 100%;">

          <!-- Brand -->
          <tr>
            <td style="padding: 0 0 44px 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td valign="middle" style="padding-right: 9px;">
                    <img src="${logoSrc}" alt="" width="18" height="26" style="display: block; width: 18px; height: 26px;" />
                  </td>
                  <td valign="middle" style="font-family: ${font}; font-size: 17px; font-weight: 600; color: #09090b; letter-spacing: -0.03em;">
                    unideals
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Headline -->
          <tr>
            <td style="font-family: ${font};">
              <h1 class="h1" style="margin: 0 0 20px 0; font-size: 34px; line-height: 40px; font-weight: 600; color: #09090b; letter-spacing: -0.035em;">
                You're on the list.
              </h1>
              <p style="margin: 0 0 14px 0; font-size: 16px; line-height: 26px; color: #3f3f46;">
                ${greeting}
              </p>
              <p style="margin: 0 0 36px 0; font-size: 16px; line-height: 26px; color: #52525b;">
                Thanks for joining early access to Unideals, the marketplace built for your campus. Buy, sell and trade textbooks, electronics and hostel essentials with verified students, without the group-chat chaos.
              </p>
            </td>
          </tr>

          <!-- Early access pass -->
          <tr>
            <td style="padding: 0 0 40px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td class="pass-pad" bgcolor="#0c0b1d" style="background-color: #0c0b1d; background-image: linear-gradient(135deg, #0c0b1d 0%, #17165a 62%, #3838ec 140%); border-radius: 16px; padding: 28px 30px; font-family: ${font};">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td valign="middle" style="font-family: ${mono}; font-size: 11px; line-height: 16px; letter-spacing: 0.14em; text-transform: uppercase; color: #a5a4ff;">
                          Early access pass
                        </td>
                        <td valign="middle" align="right">
                          <span style="display: inline-block; background-color: #123a35; border: 1px solid #1f6b5a; border-radius: 999px; padding: 3px 10px; font-family: ${font}; font-size: 11px; line-height: 16px; font-weight: 600; color: #6ee7b7; white-space: nowrap;">&#9679;&nbsp; Confirmed</span>
                        </td>
                      </tr>
                    </table>

                    <p style="margin: 28px 0 4px 0; font-size: 13px; line-height: 20px; color: #a1a1c8;">Campus launch</p>
                    <p class="pass-date" style="margin: 0 0 28px 0; font-size: 30px; line-height: 36px; font-weight: 600; color: #ffffff; letter-spacing: -0.03em;">${launchDate}</p>

                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top: 1px solid #2c2b5e;">
                      <tr>
                        <td valign="top" style="padding-top: 16px; font-family: ${font};">
                          <p style="margin: 0 0 2px 0; font-size: 11px; line-height: 16px; letter-spacing: 0.08em; text-transform: uppercase; color: #8584b0;">Member</p>
                          <p style="margin: 0; font-size: 13px; line-height: 20px; color: #e4e4f5; word-break: break-all;">${safeEmail || "you"}</p>
                        </td>
                        <td valign="top" align="right" style="padding-top: 16px; padding-left: 12px; font-family: ${font};">
                          <p style="margin: 0 0 2px 0; font-size: 11px; line-height: 16px; letter-spacing: 0.08em; text-transform: uppercase; color: #8584b0;">Access</p>
                          <p style="margin: 0; font-size: 13px; line-height: 20px; color: #e4e4f5; white-space: nowrap;">Verified students</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Next steps -->
          <tr>
            <td style="font-family: ${font};">
              <p style="margin: 0 0 4px 0; font-size: 12px; line-height: 18px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #a1a1aa;">What happens next</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 36px 0;">
                ${step("01", "Your spot is saved", "Nothing else to do. You're in line for early access.")}
                ${step("02", "We'll email you at launch", "One email, the moment Unideals opens at your campus.")}
                ${step("03", "Start trading", "Sign in with your university email and deal with verified students.", true)}
              </table>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="padding: 0 0 14px 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btn">
                <tr>
                  <td align="center" bgcolor="#3838ec" style="border-radius: 10px; background-color: #3838ec;">
                    <!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${shareUrl}" style="height:46px;v-text-anchor:middle;width:260px;" arcsize="22%" stroke="f" fillcolor="#3838ec"><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:15px;font-weight:600;">Invite friends on WhatsApp</center></v:roundrect><![endif]-->
                    <!--[if !mso]><!-- --><a href="${shareUrl}" target="_blank" style="display: inline-block; padding: 13px 26px; font-family: ${font}; font-size: 15px; font-weight: 600; line-height: 20px; color: #ffffff; text-decoration: none; border-radius: 10px; letter-spacing: -0.01em;">Invite friends on WhatsApp&nbsp;&nbsp;&rarr;</a><!--<![endif]-->
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 0 44px 0; font-family: ${font}; font-size: 14px; line-height: 22px; color: #71717a;">
              More students from your campus means more to find on day one.
            </td>
          </tr>

          <!-- Sign-off -->
          <tr>
            <td style="padding: 0 0 48px 0; font-family: ${font}; font-size: 15px; line-height: 24px; color: #52525b;">
              See you at launch,<br />
              <span style="color: #09090b; font-weight: 600;">The Unideals team</span>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="border-top: 1px solid #ececef; padding: 28px 0 0 0; font-family: ${font};">
              <p style="margin: 0 0 14px 0; font-size: 13px; line-height: 20px;">
                ${footLink("https://www.unideals.in/", "Website")}${dot}${footLink("https://www.instagram.com/unidealsdotin/", "Instagram")}${dot}${footLink("https://x.com/unidealsdotin", "X")}${dot}${footLink("https://www.youtube.com/@unidealsdotin", "YouTube")}
              </p>
              <p style="margin: 0 0 6px 0; font-size: 12px; line-height: 19px; color: #a1a1aa;">
                You're receiving this because you joined the waitlist at unideals.in. Questions? Reply to this email or write to <a href="mailto:${SUPPORT_EMAIL}" style="color: #71717a; text-decoration: underline;">${SUPPORT_EMAIL}</a>.
              </p>
              <p style="margin: 0; font-size: 12px; line-height: 19px; color: #a1a1aa;">
                &copy; ${LAUNCH_DATE.getFullYear()} Unideals. Made for students in India.
              </p>
            </td>
          </tr>

        </table>
        <!--[if mso]></td></tr></table><![endif]-->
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
