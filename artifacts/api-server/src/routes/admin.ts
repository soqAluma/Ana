import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { merchantsTable, transactionsTable, commissionSettingsTable } from "@workspace/db";
import { eq, desc, count, sum } from "drizzle-orm";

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

async function requireAdmin(req: any, res: any, next: any) {
  const merchant = await db.query.merchantsTable.findFirst({
    where: eq(merchantsTable.clerkUserId, req.userId),
  });
  if (!merchant?.isAdmin) {
    return res.status(403).json({ error: "Forbidden: Admin access required" });
  }
  req.merchant = merchant;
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

router.get("/commission", requireAuth, async (req: any, res: any) => {
  try {
    const commission = await ensureCommissionExists();
    res.json(commission);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/commission", requireAuth, requireAdmin, async (req: any, res: any) => {
  try {
    const commission = await ensureCommissionExists();
    const { commissionRate } = req.body;
    if (typeof commissionRate !== "number" || commissionRate < 0 || commissionRate > 100) {
      return res.status(400).json({ error: "Commission rate must be between 0 and 100" });
    }
    const [updated] = await db
      .update(commissionSettingsTable)
      .set({ commissionRate, updatedAt: new Date() })
      .where(eq(commissionSettingsTable.id, commission.id))
      .returning();
    res.json(updated);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/merchants", requireAuth, requireAdmin, async (req: any, res: any) => {
  try {
    const limit = Number(req.query.limit) || 20;
    const offset = Number(req.query.offset) || 0;
    const items = await db
      .select()
      .from(merchantsTable)
      .orderBy(desc(merchantsTable.createdAt))
      .limit(limit)
      .offset(offset);
    const [{ total }] = await db.select({ total: count() }).from(merchantsTable);
    res.json({ items, total });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/transactions", requireAuth, requireAdmin, async (req: any, res: any) => {
  try {
    const limit = Number(req.query.limit) || 20;
    const offset = Number(req.query.offset) || 0;
    const items = await db
      .select({
        id: transactionsTable.id,
        merchantId: transactionsTable.merchantId,
        merchantShopName: merchantsTable.shopName,
        nowpaymentsPaymentId: transactionsTable.nowpaymentsPaymentId,
        amountUsd: transactionsTable.amountUsd,
        commissionRate: transactionsTable.commissionRate,
        commissionAmountUsd: transactionsTable.commissionAmountUsd,
        netAmountUsd: transactionsTable.netAmountUsd,
        currency: transactionsTable.currency,
        status: transactionsTable.status,
        paymentUrl: transactionsTable.paymentUrl,
        description: transactionsTable.description,
        createdAt: transactionsTable.createdAt,
        updatedAt: transactionsTable.updatedAt,
      })
      .from(transactionsTable)
      .leftJoin(merchantsTable, eq(transactionsTable.merchantId, merchantsTable.id))
      .orderBy(desc(transactionsTable.createdAt))
      .limit(limit)
      .offset(offset);
    const [{ total }] = await db.select({ total: count() }).from(transactionsTable);
    res.json({ items, total });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stats", requireAuth, requireAdmin, async (req: any, res: any) => {
  try {
    const [merchantStats] = await db.select({ total: count() }).from(merchantsTable);
    const [activeMerchants] = await db
      .select({ count: count() })
      .from(merchantsTable)
      .where(eq(merchantsTable.apiKeyVerified, true));
    const [txStats] = await db
      .select({
        totalTransactions: count(),
        totalVolumeUsd: sum(transactionsTable.amountUsd),
        totalCommissionEarnedUsd: sum(transactionsTable.commissionAmountUsd),
      })
      .from(transactionsTable);
    const commission = await ensureCommissionExists();
    res.json({
      totalMerchants: merchantStats.total || 0,
      activeMerchants: activeMerchants.count || 0,
      totalTransactions: txStats.totalTransactions || 0,
      totalVolumeUsd: Number(txStats.totalVolumeUsd) || 0,
      totalCommissionEarnedUsd: Number(txStats.totalCommissionEarnedUsd) || 0,
      currentCommissionRate: commission.commissionRate,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
