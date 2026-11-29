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
 * Product-style letter: brand hero image, short human copy, one button, quiet footer.
 * - Table-based, inline-styled: renders in Gmail, Outlook, Apple Mail, Yahoo
 * - Images (logo, hero) load from the deployed site; alt text keeps it readable if blocked
 * - Hidden preheader, bulletproof CTA (VML for Outlook), reason-for-receiving footer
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
  const heroSrc = `${assetBase}/email/hero.jpg`;


  const shareUrl =
    "https://api.whatsapp.com/send?text=" +
    encodeURIComponent(
      "I just joined the Unideals waitlist - the student marketplace for our campus. Join here: https://www.unideals.in/"
    );

  const font =
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

  const detail = (label: string, value: string, last = false) => `
                      <tr>
                        <td style="padding: 14px 0; ${last ? "" : "border-bottom: 1px solid #ececf1;"} font-family: ${font}; font-size: 14px; line-height: 20px; color: #6b6b76;">${label}</td>
                        <td align="right" style="padding: 14px 0; ${last ? "" : "border-bottom: 1px solid #ececf1;"} font-family: ${font}; font-size: 14px; line-height: 20px; font-weight: 600; color: #111114;">${value}</td>
                      </tr>`;

  // Feature tile: illustration + title + one line. Stacks into one column on phones.
  const feature = (img: string, title: string, body: string, pad: string) => `
                        <td class="col" valign="top" width="33.33%" style="width: 33.33%; padding: ${pad};">
                          <img src="${assetBase}/email/${img}" alt="" width="148" style="display: block; width: 100%; max-width: 148px; height: auto; border-radius: 12px; border: 1px solid #ececf4;" />
                          <p class="ft" style="margin: 14px 0 4px 0; font-family: ${font}; font-size: 14px; line-height: 20px; font-weight: 600; color: #111114;">${title}</p>
                          <p style="margin: 0; font-family: ${font}; font-size: 13px; line-height: 19px; color: #6b6b76;">${body}</p>
                        </td>`;

  const social = (href: string, icon: string, label: string) => `
                  <td style="padding: 0 6px;">
                    <a href="${href}" target="_blank" style="text-decoration: none;">
                      <img src="${assetBase}/email/icon-${icon}.png" alt="${label}" width="36" height="36" style="display: block; width: 36px; height: 36px; border-radius: 18px;" />
                    </a>
                  </td>`;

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
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; }
    table { border-collapse: collapse !important; }
    body { margin: 0 !important; padding: 0 !important; width: 100% !important; }
    a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; }
    @media only screen and (max-width: 600px) {
      .wrapper { padding: 24px 12px 32px 12px !important; }
      .content { padding: 28px 24px 32px 24px !important; }
      .h1 { font-size: 24px !important; line-height: 30px !important; }
      .col { display: block !important; width: 100% !important; padding: 0 0 16px 0 !important; box-sizing: border-box; overflow: hidden; }
      .col img { float: left !important; width: 104px !important; max-width: 104px !important; margin: 0 14px 0 0 !important; }
      .col p { overflow: hidden; }
      .col .ft { margin-top: 18px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f4f6;">
  <!-- Preheader: shown in the inbox preview line, hidden in the email body -->
  <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all; font-size: 1px; line-height: 1px; color: #f4f4f6; opacity: 0;">
    Thanks for signing up. Your spot is saved, and you'll be among the first in when we open.
    &#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f4f4f6;">
    <tr>
      <td align="center" class="wrapper" style="padding: 40px 16px 48px 16px;">
        <!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; width: 100%;">

          <!-- Brand -->
          <tr>
            <td align="center" style="padding: 0 0 24px 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td valign="middle" style="padding-right: 8px;">
                    <img src="${logoSrc}" alt="" width="17" height="25" style="display: block; width: 17px; height: 25px;" />
                  </td>
                  <td valign="middle" style="font-family: ${font}; font-size: 19px; font-weight: 700; color: #111114; letter-spacing: -0.03em;">
                    unideals
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background-color: #ffffff; border: 1px solid #e7e7ec; border-radius: 16px; overflow: hidden;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">

                <!-- Hero -->
                <tr>
                  <td style="border-radius: 16px 16px 0 0; overflow: hidden; background-color: #f1f1fe;">
                    <a href="https://www.unideals.in/" target="_blank" style="text-decoration: none;">
                      <img src="${heroSrc}" alt="Unideals: buy and sell with students on your campus" width="558" style="display: block; width: 100%; max-width: 558px; height: auto; border-radius: 16px 16px 0 0; font-family: ${font}; font-size: 14px; color: #6b6b76;" />
                    </a>
                  </td>
                </tr>

                <!-- Letter -->
                <tr>
                  <td class="content" style="padding: 36px 44px 40px 44px; font-family: ${font};">
                    <h1 class="h1" style="margin: 0 0 18px 0; font-size: 26px; line-height: 32px; font-weight: 700; color: #111114; letter-spacing: -0.02em;">
                      You're on the waitlist
                    </h1>
                    <p style="margin: 0 0 16px 0; font-size: 16px; line-height: 26px; color: #3d3d45;">
                      ${greeting}
                    </p>
                    <p style="margin: 0 0 16px 0; font-size: 16px; line-height: 26px; color: #3d3d45;">
                      Thanks for signing up. We're building Unideals so students can buy and sell on campus without digging through group chats: textbooks, laptops, cycles, hostel stuff, all from people at your own college.
                    </p>
                    <p style="margin: 0 0 32px 0; font-size: 16px; line-height: 26px; color: #3d3d45;">
                      Your spot is saved. We'll send you one email the day we open, so you can get in before everyone else.
                    </p>

                    <!-- Features -->
                    <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 22px; font-weight: 600; color: #111114;">
                      What you'll be able to do
                    </p>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 32px 0;">
                      <tr>
                        ${feature("feat-find.jpg", "Find it fast", "Search what students near you are selling.", "0 10px 0 0")}
                        ${feature("feat-sell.jpg", "Sell in a minute", "List once and reach buyers on your campus.", "0 5px")}
                        ${feature("feat-chat.jpg", "Chat and deal", "Ask, agree on a price, meet up. Done.", "0 0 0 10px")}
                      </tr>
                    </table>

                    <!-- Details -->
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 32px 0; border-top: 1px solid #ececf1; border-bottom: 1px solid #ececf1;">
                      ${detail("Your spot", "Saved")}
                      ${detail("Early access", "Included")}
                      ${detail("Cost to join", "Free", true)}
                    </table>

                    <p style="margin: 0 0 20px 0; font-size: 16px; line-height: 26px; color: #3d3d45;">
                      The more people from your campus join, the more you'll find on day one. If you know someone who'd use it, send it their way.
                    </p>

                    <!-- CTA -->
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 32px 0;">
                      <tr>
                        <td align="center" bgcolor="#3838ec" style="border-radius: 8px; background-color: #3838ec;">
                          <!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${shareUrl}" style="height:44px;v-text-anchor:middle;width:230px;" arcsize="18%" stroke="f" fillcolor="#3838ec"><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:15px;font-weight:bold;">Share on WhatsApp</center></v:roundrect><![endif]-->
                          <!--[if !mso]><!-- --><a href="${shareUrl}" target="_blank" style="display: inline-block; padding: 12px 24px; font-family: ${font}; font-size: 15px; font-weight: 600; line-height: 20px; color: #ffffff; text-decoration: none; border-radius: 8px;">Share on WhatsApp</a><!--<![endif]-->
                        </td>
                      </tr>
                    </table>

                    <p style="margin: 0; font-size: 16px; line-height: 26px; color: #3d3d45;">
                      See you soon,<br />
                      Team Unideals
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding: 36px 24px 0 24px; font-family: ${font};">
              <p style="margin: 0 0 16px 0; font-size: 14px; line-height: 20px; font-weight: 600; color: #3d3d45;">
                Follow along for campus drops and launch news
              </p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 0 auto 28px auto;">
                <tr>
                  ${social("https://www.instagram.com/unidealsdotin/", "instagram", "Instagram")}
                  ${social("https://discord.com/invite/j7Zc7e8cD", "discord", "Discord")}
                  ${social("https://x.com/unidealsdotin", "x", "X")}
                  ${social("https://www.youtube.com/@unidealsdotin", "youtube", "YouTube")}
                </tr>
              </table>
              <p style="margin: 0 0 6px 0; font-size: 12px; line-height: 18px; color: #8e8e99;">
                You're getting this because you joined the waitlist on unideals.in.<br />
                Questions? Just reply, or write to <a href="mailto:${SUPPORT_EMAIL}" style="color: #6b6b76; text-decoration: underline;">${SUPPORT_EMAIL}</a>.
              </p>
              <p style="margin: 0; font-size: 12px; line-height: 18px; color: #8e8e99;">
                &copy; ${LAUNCH_DATE.getFullYear()} Unideals &middot; <a href="https://www.unideals.in/" target="_blank" style="color: #8e8e99; text-decoration: none;">unideals.in</a>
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
  const textContent = [
    `Hi ${name?.trim() || "there"},`,
    "",
    "Thanks for signing up. We're building Unideals so students can buy and sell on campus without digging through group chats: textbooks, laptops, cycles, hostel stuff, all from people at your own college.",
    "",
    "Your spot is saved. We'll send you one email the day we open, so you can get in before everyone else.",
    "",
    "Your spot: Saved",
    "Early access: Included",
    "Cost to join: Free",
    "",
    "The more people from your campus join, the more you'll find on day one. Share it: https://www.unideals.in/",
    "",
    "See you soon,",
    "Team Unideals",
    "",
    `You're getting this because you joined the waitlist on unideals.in. Questions? Just reply, or write to ${SUPPORT_EMAIL}.`,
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
