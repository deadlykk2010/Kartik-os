/**
 * Optional Vercel Serverless Endpoint (/api/contact)
 * Sends instant email notifications via Resend (RESEND_API_KEY) or forwards to
 * a webhook (CONTACT_WEBHOOK_URL) when configured in Vercel environment variables.
 */
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, email, phone, reason } = req.body || {};
  if (!name || !email || !reason) {
    return res.status(400).json({ error: "Name, email, and reason are required." });
  }

  const resendKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL || "kartik@deadgt2210.dev";
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;

  try {
    if (resendKey) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "Ryoku Studio <onboarding@resend.dev>",
          to: [toEmail],
          reply_to: email,
          subject: `New contact from ${name} (${email})`,
          text: [
            `Name: ${name}`,
            `Email: ${email}`,
            `Phone: ${phone || "Not provided"}`,
            "",
            "Message:",
            reason
          ].join("\n")
        })
      });

      if (!response.ok) {
        const errBody = await response.text();
        return res.status(502).json({ error: `Email provider error: ${errBody}` });
      }
      return res.status(200).json({ ok: true, mode: "email" });
    }

    if (webhookUrl) {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `**New Contact Message**\n**Name:** ${name}\n**Email:** ${email}\n**Phone:** ${phone || "N/A"}\n**Why:** ${reason}`
        })
      });

      if (!response.ok) {
        return res.status(502).json({ error: "Webhook delivery failed." });
      }
      return res.status(200).json({ ok: true, mode: "webhook" });
    }

    return res.status(501).json({
      error: "Email relay is not configured yet (set RESEND_API_KEY or CONTACT_WEBHOOK_URL)."
    });
  } catch {
    return res.status(500).json({ error: "Unexpected error delivering message." });
  }
}
