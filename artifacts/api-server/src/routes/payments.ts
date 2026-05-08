import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { merchantsTable, transactionsTable, commissionSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

function requireAuth(req: any, res: any, next: any) {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  req.userId = userId;
  next();
}

async function ensureCommissionExists() {
  const existing = await db.query.commissionSettingsTable.findFirst();
  if (!existing) {
    const [created] = await db.insert(commissionSettingsTable).values({ commissionRate: 2.5 }).returning();
    return created;
  }
  return existing;
}

router.post("/verify", requireAuth, async (req: any, res: any) => {
  try {
    const { apiKey } = req.body;
    if (!apiKey) {
      return res.status(400).json({ error: "apiKey is required" });
    }

    const response = await fetch("https://api.nowpayments.io/v1/status", {
      headers: { "x-api-key": apiKey },
    });

    if (response.ok) {
      await db
        .update(merchantsTable)
        .set({ nowpaymentsApiKey: apiKey, apiKeyVerified: true, updatedAt: new Date() })
        .where(eq(merchantsTable.clerkUserId, req.userId));
      return res.json({ valid: true, message: "API key verified successfully" });
    } else {
      return res.json({ valid: false, message: "Invalid API key" });
    }
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/create", requireAuth, async (req: any, res: any) => {
  try {
    const merchant = await db.query.merchantsTable.findFirst({
      where: eq(merchantsTable.clerkUserId, req.userId),
    });
    if (!merchant) {
      return res.status(404).json({ error: "Merchant not found" });
    }
    if (!merchant.nowpaymentsApiKey || !merchant.apiKeyVerified) {
      return res.status(400).json({ error: "Please add and verify your NOWPayments API key first" });
    }

    const commission = await ensureCommissionExists();
    const { amountUsd, currency, description, callbackUrl, successUrl, cancelUrl } = req.body;

    if (!amountUsd || amountUsd <= 0) {
      return res.status(400).json({ error: "amountUsd must be a positive number" });
    }
    if (!currency) {
      return res.status(400).json({ error: "currency is required" });
    }

    const commissionRate = commission.commissionRate;
    const commissionAmountUsd = (amountUsd * commissionRate) / 100;
    const netAmountUsd = amountUsd - commissionAmountUsd;

    let nowpaymentsPaymentId: string | null = null;
    let paymentUrl: string | null = null;

    try {
      const nowPayResp = await fetch("https://api.nowpayments.io/v1/invoice", {
        method: "POST",
        headers: {
          "x-api-key": merchant.nowpaymentsApiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          price_amount: netAmountUsd,
          price_currency: "usd",
          pay_currency: currency,
          order_description: description || "Payment",
          ipn_callback_url: callbackUrl,
          success_url: successUrl,
          cancel_url: cancelUrl,
        }),
      });

      if (nowPayResp.ok) {
        const nowPayData = await nowPayResp.json() as any;
        nowpaymentsPaymentId = nowPayData.id?.toString() || null;
        paymentUrl = nowPayData.invoice_url || null;
      }
    } catch (nowPayErr) {
      req.log.warn({ nowPayErr }, "NOWPayments API call failed, creating pending transaction");
    }

    const [transaction] = await db
      .insert(transactionsTable)
      .values({
        merchantId: merchant.id,
        nowpaymentsPaymentId,
        amountUsd,
        commissionRate,
        commissionAmountUsd,
        netAmountUsd,
        currency,
        status: nowpaymentsPaymentId ? "waiting" : "pending",
        paymentUrl,
        description: description || null,
        callbackUrl: callbackUrl || null,
        successUrl: successUrl || null,
        cancelUrl: cancelUrl || null,
      })
      .returning();

    res.status(201).json({
      id: transaction.id,
      nowpaymentsPaymentId: transaction.nowpaymentsPaymentId,
      paymentUrl: transaction.paymentUrl,
      status: transaction.status,
      amountUsd: transaction.amountUsd,
      commissionAmountUsd: transaction.commissionAmountUsd,
      netAmountUsd: transaction.netAmountUsd,
      currency: transaction.currency,
      createdAt: transaction.createdAt,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:paymentId", async (req: any, res: any) => {
  try {
    const { paymentId } = req.params;
    const transaction = await db.query.transactionsTable.findFirst({
      where: eq(transactionsTable.nowpaymentsPaymentId, paymentId),
    });
    if (!transaction) {
      return res.status(404).json({ error: "Payment not found" });
    }
    res.json({
      id: transaction.id,
      nowpaymentsPaymentId: transaction.nowpaymentsPaymentId,
      paymentUrl: transaction.paymentUrl,
      status: transaction.status,
      amountUsd: transaction.amountUsd,
      commissionAmountUsd: transaction.commissionAmountUsd,
      netAmountUsd: transaction.netAmountUsd,
      currency: transaction.currency,
      createdAt: transaction.createdAt,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
