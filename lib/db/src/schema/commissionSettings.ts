import { pgTable, serial, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const commissionSettingsTable = pgTable("commission_settings", {
  id: serial("id").primaryKey(),
  commissionRate: real("commission_rate").notNull().default(2.5),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCommissionSettingsSchema = createInsertSchema(commissionSettingsTable).omit({ id: true, updatedAt: true });
export type InsertCommissionSettings = z.infer<typeof insertCommissionSettingsSchema>;
export type CommissionSettings = typeof commissionSettingsTable.$inferSelect;
