import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().max(100).optional().default(""),
  email: z.string().trim().email().max(255),
  company: z.string().trim().max(200).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  message: z.string().trim().min(1).max(5000),
  website: z.string().max(0).optional(), // honeypot
});

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => schema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count, error: countError } = await supabaseAdmin
      .from("contact_submissions")
      .select("id", { count: "exact", head: true })
      .eq("email", data.email)
      .gte("created_at", since);
    if (countError) {
      console.error("[Contact] Could not check enquiry rate limit", countError);
      throw new Error("Could not verify your enquiry. Please try again later.");
    }
    if ((count ?? 0) >= 3) throw new Error("Too many enquiries. Please try again later.");

    const apiKey = process.env["RESEND_API_KEY"];
    const from = process.env["EMAIL_FROM"];
    if (!apiKey || !from) {
      const missing = [...(!apiKey ? ["RESEND_API_KEY"] : []), ...(!from ? ["EMAIL_FROM"] : [])];
      console.error(`[Contact] Missing email configuration: ${missing.join(", ")}`);
      throw new Error("Email delivery is not configured. Please contact us directly.");
    }

    const senderName = [data.first_name, data.last_name]
      .filter(Boolean)
      .join(" ")
      .replace(/[\r\n]+/g, " ");
    const text = [
      `Name: ${data.first_name} ${data.last_name}`.trim(),
      `Email: ${data.email}`,
      `Company: ${data.company}`,
      `Phone: ${data.phone}`,
      "",
      data.message,
    ].join("\n");

    let response: Response;
    try {
      response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: ["avandhisravi@gmail.com"],
          reply_to: data.email,
          subject: `Website enquiry from ${senderName}`,
          text,
        }),
      });
    } catch {
      console.error("[Contact] Could not reach the email service");
      throw new Error("Email service is unavailable. Please try again later.");
    }

    if (!response.ok) {
      console.error(`[Contact] Email service returned HTTP ${response.status}`);
      throw new Error("Could not send your enquiry. Please try again later.");
    }

    const { website: _w, ...row } = data;
    const { error: insertError } = await supabaseAdmin.from("contact_submissions").insert(row);
    if (insertError) {
      console.error("[Contact] Email sent, but the enquiry could not be saved", insertError);
      return { ok: true, saved: false };
    }
    return { ok: true, saved: true };
  });
