import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { merchantsTable, transactionsTable } from "@workspace/db";
import { eq, desc, count, sum, sql } from "drizzle-orm";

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

async function getOrCreateMerchant(clerkUserId: string) {
  let merchant = await db.query.merchantsTable.findFirst({
    where: eq(merchantsTable.clerkUserId, clerkUserId),
  });
  if (!merchant) {
    const [newMerchant] = await db.insert(merchantsTable).values({ clerkUserId }).returning();
    merchant = newMerchant;
  }
  return merchant;
}

router.get("/me", requireAuth, async (req: any, res: any) => {
  try {
    const merchant = await getOrCreateMerchant(req.userId);
    res.json(merchant);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/me", requireAuth, async (req: any, res: any) => {
  try {
    const merchant = await getOrCreateMerchant(req.userId);
    const { shopName, nowpaymentsApiKey } = req.body;
    const updateData: any = { updatedAt: new Date() };
    if (shopName !== undefined) updateData.shopName = shopName;
    if (nowpaymentsApiKey !== undefined) {
      updateData.nowpaymentsApiKey = nowpaymentsApiKey;
      updateData.apiKeyVerified = false;
    }
    const [updated] = await db
      .update(merchantsTable)
      .set(updateData)
      .where(eq(merchantsTable.id, merchant.id))
      .returning();
    res.json(updated);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/me/transactions", requireAuth, async (req: any, res: any) => {
  try {
    const merchant = await getOrCreateMerchant(req.userId);
    const limit = Number(req.query.limit) || 20;
    const offset = Number(req.query.offset) || 0;

    const items = await db
      .select()
      .from(transactionsTable)
      .where(eq(transactionsTable.merchantId, merchant.id))
      .orderBy(desc(transactionsTable.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: count() })
      .from(transactionsTable)
      .where(eq(transactionsTable.merchantId, merchant.id));

    res.json({ items, total });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/me/stats", requireAuth, async (req: any, res: any) => {
  try {
    const merchant = await getOrCreateMerchant(req.userId);

    const [stats] = await db
      .select({
        totalTransactions: count(),
        totalVolumeUsd: sum(transactionsTable.amountUsd),
        totalCommissionPaidUsd: sum(transactionsTable.commissionAmountUsd),
      })
      .from(transactionsTable)
      .where(eq(transactionsTable.merchantId, merchant.id));

    const [successStats] = await db
      .select({ count: count() })
      .from(transactionsTable)
      .where(
        sql`${transactionsTable.merchantId} = ${merchant.id} AND ${transactionsTable.status} = 'finished'`
      );

    const [pendingStats] = await db
      .select({ count: count() })
      .from(transactionsTable)
      .where(
        sql`${transactionsTable.merchantId} = ${merchant.id} AND ${transactionsTable.status} IN ('pending','waiting','confirming','sending')`
      );

    res.json({
      totalTransactions: stats.totalTransactions || 0,
      totalVolumeUsd: Number(stats.totalVolumeUsd) || 0,
      totalCommissionPaidUsd: Number(stats.totalCommissionPaidUsd) || 0,
      successfulTransactions: successStats.count || 0,
      pendingTransactions: pendingStats.count || 0,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
