import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  location: text("location"),
  contactId: integer("contact_id"),
  dealId: integer("deal_id"),
  googleEventId: text("google_event_id"),
  isAllDay: boolean("is_all_day").default(false),
  recurrence: text("recurrence"), // RRULE string for recurring events
  reminderMinutes: integer("reminder_minutes").default(15),
  attendees: text("attendees").array(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export const eventTypes = ["meeting", "call", "follow-up", "demo", "other"] as const;