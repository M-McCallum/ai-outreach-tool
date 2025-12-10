import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";

export async function POST(request: NextRequest) {
  // Get the webhook secret from environment
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error("Missing CLERK_WEBHOOK_SECRET");
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 }
    );
  }

  // Get headers
  const headersList = await headers();
  const svix_id = headersList.get("svix-id");
  const svix_timestamp = headersList.get("svix-timestamp");
  const svix_signature = headersList.get("svix-signature");

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return NextResponse.json(
      { error: "Missing svix headers" },
      { status: 400 }
    );
  }

  // Get the body
  const payload = await request.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your secret
  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  // Verify the webhook
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Webhook verification failed:", err);
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  // Handle the webhook
  const eventType = evt.type;
  console.log("Clerk webhook received:", eventType);

  switch (eventType) {
    case "user.created":
      // Create user in our database
      const { id, email_addresses, first_name, last_name } = evt.data;
      const primaryEmail = email_addresses?.[0]?.email_address;

      console.log("Creating user:", { id, primaryEmail, first_name, last_name });

      // TODO: Insert user into database
      // await db.insert(users).values({
      //   clerkId: id,
      //   email: primaryEmail,
      //   firstName: first_name,
      //   lastName: last_name,
      // });

      break;

    case "user.updated":
      // Update user in our database
      console.log("Updating user:", evt.data.id);
      // TODO: Update user in database
      break;

    case "user.deleted":
      // Delete user from our database
      console.log("Deleting user:", evt.data.id);
      // TODO: Delete user from database
      break;

    default:
      console.log("Unhandled webhook event:", eventType);
  }

  return NextResponse.json({ received: true });
}
