import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server.js";

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Sends the contact form by email. Nothing a visitor writes (name, address, message) is ever
 * logged, and neither is an error's own text, which can quote it: only what kind it was.
 */
export async function POST(req: NextRequest) {
  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // The mail service answers a refusal instead of failing, so its answer has to be read.
    const { error } = await resend.emails.send({
      from: "contact@alanxgarcia.dev",
      to: "alangarcia2096@gmail.com",
      subject: `Portfolio message from ${name}`,
      text: `From: ${name} (${email})\n\n${message}`,
    });

    if (error) {
      console.error("Contact form: message not sent", error.name);
      return NextResponse.json(
        { error: "Failed to send message" },
        { status: 502 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(
      "Contact form: message not sent",
      error instanceof Error ? error.name : "unknown error",
    );
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 },
    );
  }
}
