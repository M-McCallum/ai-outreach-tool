import { pgTable, text, timestamp, boolean, integer, jsonb, uniqueIndex, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { createId } from '@paralleldrive/cuid2';

export const users = pgTable('users', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  clerkId: text('clerk_id').notNull().unique(),
  email: text('email').notNull().unique(),
  firstName: text('first_name'),
  lastName: text('last_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  emailAccounts: many(emailAccounts),
  prospectLists: many(prospectLists),
  campaigns: many(campaigns),
}));

export const emailAccounts = pgTable('email_accounts', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  email: text('email').notNull(),
  provider: text('provider').notNull(),
  dailyLimit: integer('daily_limit').default(50).notNull(),
  warmupEnabled: boolean('warmup_enabled').default(false).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => [
  uniqueIndex('email_accounts_user_email_idx').on(t.userId, t.email),
]);

export const emailAccountsRelations = relations(emailAccounts, ({ one }) => ({
  user: one(users, {
    fields: [emailAccounts.userId],
    references: [users.id],
  }),
}));

export const prospectLists = pgTable('prospect_lists', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const prospectListsRelations = relations(prospectLists, ({ one, many }) => ({
  user: one(users, {
    fields: [prospectLists.userId],
    references: [users.id],
  }),
  prospects: many(prospects),
}));

export const prospects = pgTable('prospects', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  listId: text('list_id').notNull().references(() => prospectLists.id, { onDelete: 'cascade' }),
  email: text('email').notNull(),
  firstName: text('first_name'),
  lastName: text('last_name'),
  company: text('company'),
  jobTitle: text('job_title'),
  customFields: jsonb('custom_fields'),
  status: text('status').default('active').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => [
  uniqueIndex('prospects_list_email_idx').on(t.listId, t.email),
]);

export const prospectsRelations = relations(prospects, ({ one, many }) => ({
  list: one(prospectLists, {
    fields: [prospects.listId],
    references: [prospectLists.id],
  }),
  campaignProspects: many(campaignProspects),
  emailLogs: many(emailLogs),
}));

export const campaigns = pgTable('campaigns', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  status: text('status').default('draft').notNull(),
  timezone: text('timezone').default('America/New_York').notNull(),
  dailyLimit: integer('daily_limit').default(50).notNull(),
  trackOpens: boolean('track_opens').default(true).notNull(),
  trackClicks: boolean('track_clicks').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  startedAt: timestamp('started_at'),
});

export const campaignsRelations = relations(campaigns, ({ one, many }) => ({
  user: one(users, {
    fields: [campaigns.userId],
    references: [users.id],
  }),
  steps: many(campaignSteps),
  campaignProspects: many(campaignProspects),
  emailLogs: many(emailLogs),
}));

export const campaignSteps = pgTable('campaign_steps', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  campaignId: text('campaign_id').notNull().references(() => campaigns.id, { onDelete: 'cascade' }),
  order: integer('order').notNull(),
  subject: text('subject'),
  body: text('body'),
  delayHours: integer('delay_hours').default(24).notNull(),
  sendWindow: jsonb('send_window'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const campaignStepsRelations = relations(campaignSteps, ({ one, many }) => ({
  campaign: one(campaigns, {
    fields: [campaignSteps.campaignId],
    references: [campaigns.id],
  }),
  emailLogs: many(emailLogs),
}));

export const campaignProspects = pgTable('campaign_prospects', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  campaignId: text('campaign_id').notNull().references(() => campaigns.id, { onDelete: 'cascade' }),
  prospectId: text('prospect_id').notNull().references(() => prospects.id, { onDelete: 'cascade' }),
  status: text('status').default('pending').notNull(),
  currentStepId: text('current_step_id'),
  enrolledAt: timestamp('enrolled_at').defaultNow().notNull(),
}, (t) => [
  uniqueIndex('campaign_prospects_unique_idx').on(t.campaignId, t.prospectId),
]);

export const campaignProspectsRelations = relations(campaignProspects, ({ one }) => ({
  campaign: one(campaigns, {
    fields: [campaignProspects.campaignId],
    references: [campaigns.id],
  }),
  prospect: one(prospects, {
    fields: [campaignProspects.prospectId],
    references: [prospects.id],
  }),
}));

export const emailLogs = pgTable('email_logs', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  campaignId: text('campaign_id').notNull().references(() => campaigns.id, { onDelete: 'cascade' }),
  prospectId: text('prospect_id').notNull().references(() => prospects.id, { onDelete: 'cascade' }),
  stepId: text('step_id').notNull().references(() => campaignSteps.id, { onDelete: 'cascade' }),
  subject: text('subject').notNull(),
  body: text('body').notNull(),
  status: text('status').default('queued').notNull(),
  scheduledFor: timestamp('scheduled_for').notNull(),
  sentAt: timestamp('sent_at'),
  openedAt: timestamp('opened_at'),
  clickedAt: timestamp('clicked_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const emailLogsRelations = relations(emailLogs, ({ one }) => ({
  campaign: one(campaigns, {
    fields: [emailLogs.campaignId],
    references: [campaigns.id],
  }),
  prospect: one(prospects, {
    fields: [emailLogs.prospectId],
    references: [prospects.id],
  }),
  step: one(campaignSteps, {
    fields: [emailLogs.stepId],
    references: [campaignSteps.id],
  }),
}));

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type EmailAccount = typeof emailAccounts.$inferSelect;
export type NewEmailAccount = typeof emailAccounts.$inferInsert;
export type ProspectList = typeof prospectLists.$inferSelect;
export type NewProspectList = typeof prospectLists.$inferInsert;
export type Prospect = typeof prospects.$inferSelect;
export type NewProspect = typeof prospects.$inferInsert;
export type Campaign = typeof campaigns.$inferSelect;
export type NewCampaign = typeof campaigns.$inferInsert;
export type CampaignStep = typeof campaignSteps.$inferSelect;
export type NewCampaignStep = typeof campaignSteps.$inferInsert;
export type CampaignProspect = typeof campaignProspects.$inferSelect;
export type NewCampaignProspect = typeof campaignProspects.$inferInsert;
export type EmailLog = typeof emailLogs.$inferSelect;
export type NewEmailLog = typeof emailLogs.$inferInsert;
