import { inngest } from "./client";

// Send email job
export const sendEmailJob = inngest.createFunction(
  {
    id: "send-email",
    name: "Send Email",
    retries: 3,
  },
  { event: "email/send" },
  async ({ event, step }) => {
    const { emailLogId, to, subject, body, fromEmail } = event.data;

    // Step 1: Validate the email log exists
    const emailLog = await step.run("validate-email-log", async () => {
      // TODO: Fetch email log from database
      console.log("Validating email log:", emailLogId);
      return { id: emailLogId, status: "queued" };
    });

    // Step 2: Check daily sending limits
    await step.run("check-limits", async () => {
      // TODO: Check if daily limit has been reached
      console.log("Checking sending limits");
      return { withinLimit: true };
    });

    // Step 3: Send the email via Resend
    const result = await step.run("send-email", async () => {
      // TODO: Send via Resend API
      console.log("Sending email to:", to);
      console.log("Subject:", subject);

      // Simulate sending
      return {
        success: true,
        messageId: `msg_${Date.now()}`,
        sentAt: new Date().toISOString(),
      };
    });

    // Step 4: Update the email log status
    await step.run("update-status", async () => {
      // TODO: Update email log in database
      console.log("Updating email log status to sent");
      return { updated: true };
    });

    return {
      success: true,
      messageId: result.messageId,
      sentAt: result.sentAt,
    };
  }
);

// Process campaign job
export const processCampaignJob = inngest.createFunction(
  {
    id: "process-campaign",
    name: "Process Campaign",
    retries: 2,
  },
  { event: "campaign/process" },
  async ({ event, step }) => {
    const { campaignId } = event.data;

    // Step 1: Get campaign details
    const campaign = await step.run("get-campaign", async () => {
      // TODO: Fetch campaign from database
      console.log("Fetching campaign:", campaignId);
      return {
        id: campaignId,
        name: "Test Campaign",
        dailyLimit: 50,
        status: "active",
      };
    });

    // Step 2: Get pending prospects
    const prospects = await step.run("get-pending-prospects", async () => {
      // TODO: Fetch prospects from database
      console.log("Fetching pending prospects for campaign");
      return [];
    });

    // Step 3: Queue emails for each prospect
    const queuedCount = await step.run("queue-emails", async () => {
      // TODO: Create email logs and queue send events
      console.log("Queueing emails for prospects");
      return 0;
    });

    return {
      success: true,
      campaignId,
      queuedEmails: queuedCount,
    };
  }
);

// Schedule campaign emails
export const scheduleCampaignJob = inngest.createFunction(
  {
    id: "schedule-campaign",
    name: "Schedule Campaign Emails",
    retries: 1,
  },
  { cron: "0 * * * *" }, // Run every hour
  async ({ step }) => {
    // Step 1: Get active campaigns
    const campaigns = await step.run("get-active-campaigns", async () => {
      // TODO: Fetch active campaigns from database
      console.log("Fetching active campaigns");
      return [];
    });

    // Step 2: Process each campaign
    for (const campaign of campaigns) {
      await step.sendEvent("process-campaign", {
        name: "campaign/process",
        data: { campaignId: campaign.id },
      });
    }

    return {
      success: true,
      processedCampaigns: campaigns.length,
    };
  }
);

export const functions = [sendEmailJob, processCampaignJob, scheduleCampaignJob];
