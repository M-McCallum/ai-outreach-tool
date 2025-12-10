import { NextRequest, NextResponse } from "next/server";

// Resend webhook types
type ResendWebhookEvent = {
  type: "email.sent" | "email.delivered" | "email.opened" | "email.clicked" | "email.bounced" | "email.complained";
  created_at: string;
  data: {
    email_id: string;
    from: string;
    to: string[];
    subject: string;
    // Additional fields based on event type
    click?: { link: string };
  };
};

export async function POST(request: NextRequest) {
  try {
    const body: ResendWebhookEvent = await request.json();

    console.log("Resend webhook received:", body.type);

    switch (body.type) {
      case "email.sent":
        // Email was sent successfully
        // TODO: Update email log status
        break;

      case "email.delivered":
        // Email was delivered
        // TODO: Update email log status
        break;

      case "email.opened":
        // Email was opened
        // TODO: Update email log openedAt timestamp
        break;

      case "email.clicked":
        // Link in email was clicked
        // TODO: Update email log clickedAt timestamp
        break;

      case "email.bounced":
        // Email bounced
        // TODO: Mark prospect as bounced, update email log status
        break;

      case "email.complained":
        // Recipient marked as spam
        // TODO: Mark prospect as complained, update email log status
        break;

      default:
        console.log("Unknown webhook event type:", body.type);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
