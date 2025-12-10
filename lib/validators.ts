import { z } from 'zod';

export const prospectSchema = z.object({
  email: z.string().email('Invalid email address'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  company: z.string().optional(),
  jobTitle: z.string().optional(),
  customFields: z.record(z.string()).optional(),
});

export const prospectListSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  description: z.string().max(500, 'Description too long').optional(),
});

export const campaignSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  timezone: z.string().default('America/New_York'),
  dailyLimit: z.number().min(1).max(500).default(50),
  trackOpens: z.boolean().default(true),
  trackClicks: z.boolean().default(true),
});

export const campaignStepSchema = z.object({
  subject: z.string().min(1, 'Subject is required').max(200, 'Subject too long'),
  body: z.string().min(1, 'Body is required'),
  delayHours: z.number().min(0).max(720).default(24),
  sendWindow: z.object({
    days: z.array(z.number().min(0).max(6)),
    startHour: z.number().min(0).max(23),
    endHour: z.number().min(0).max(23),
  }).optional(),
});

export const csvRowSchema = z.object({
  email: z.string().email(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  company: z.string().optional(),
  job_title: z.string().optional(),
}).passthrough();

export type ProspectInput = z.infer<typeof prospectSchema>;
export type ProspectListInput = z.infer<typeof prospectListSchema>;
export type CampaignInput = z.infer<typeof campaignSchema>;
export type CampaignStepInput = z.infer<typeof campaignStepSchema>;
export type CSVRowInput = z.infer<typeof csvRowSchema>;
