import { pgTable, serial, integer, real, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { merchantsTable } from "./merchants";

export const transactionStatusEnum = ["pending", "waiting", "confirming", "confirmed", "sending", "partially_paid", "finished", "failed", "refunded", "expired"] as const;

export const transactionsTable = pgTable("transactions", {
  id: serial("id").primaryKey(),
  merchantId: integer("merchant_id").notNull().references(() => merchantsTable.id),
  nowpaymentsPaymentId: text("nowpayments_payment_id"),
  amountUsd: real("amount_usd").notNull(),
  commissionRate: real("commission_rate").notNull(),
  commissionAmountUsd: real("commission_amount_usd").notNull(),
  netAmountUsd: real("net_amount_usd").notNull(),
  currency: text("currency").notNull(),
  status: text("status").notNull().default("pending"),
  paymentUrl: text("payment_url"),
  description: text("description"),
  callbackUrl: text("callback_url"),
  successUrl: text("success_url"),
  cancelUrl: text("cancel_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
