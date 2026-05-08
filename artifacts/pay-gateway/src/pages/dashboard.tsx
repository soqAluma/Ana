import { useGetMyMerchant, getGetMyMerchantQueryKey, useGetMyStats, getGetMyStatsQueryKey, useGetMyTransactions, getGetMyTransactionsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, CreditCard, DollarSign, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: merchant, isLoading: isLoadingMerchant } = useGetMyMerchant(undefined, {
    query: { queryKey: getGetMyMerchantQueryKey() }
  });

  const { data: stats, isLoading: isLoadingStats } = useGetMyStats(undefined, {
    query: { queryKey: getGetMyStatsQueryKey() }
  });

  const { data: txData, isLoading: isLoadingTx } = useGetMyTransactions(
    { limit: 5, offset: 0 },
    { query: { queryKey: getGetMyTransactionsQueryKey({ limit: 5, offset: 0 }) } }
  );

  const formatCurrency = (val?: number) => {
    if (val === undefined) return "$0.00";
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'finished':
      case 'confirmed': return "bg-emerald-500/15 text-emerald-500 border-emerald-500/20";
      case 'pending':
      case 'waiting':
      case 'confirming': return "bg-amber-500/15 text-amber-500 border-amber-500/20";
      case 'failed':
      case 'expired':
      case 'refunded': return "bg-rose-500/15 text-rose-500 border-rose-500/20";
      default: return "bg-slate-500/15 text-slate-500 border-slate-500/20";
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {isLoadingMerchant ? <Skeleton className="h-9 w-64" /> : `Welcome back, ${merchant?.shopName || "Merchant"}`}
          </h1>
          <p className="text-muted-foreground mt-1">Here's an overview of your payment activity.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {isLoadingMerchant ? (
            <Skeleton className="h-10 w-40" />
          ) : merchant?.apiKeyVerified ? (
            <Badge variant="outline" className="h-10 px-4 gap-2 bg-emerald-500/10 text-emerald-500 border-emerald-500/20 rounded-full font-medium">
              <CheckCircle2 className="w-4 h-4" /> API Connected
            </Badge>
          ) : (
            <Link href="/settings">
              <Badge variant="outline" className="h-10 px-4 gap-2 bg-amber-500/10 text-amber-500 border-amber-500/20 rounded-full font-medium cursor-pointer hover:bg-amber-500/20 transition-colors">
                <AlertCircle className="w-4 h-4" /> Setup Required
              </Badge>
            </Link>
          )}
          <Link href="/create-payment">
            <Button className="rounded-full shadow-sm h-10">New Payment</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Volume</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-3xl font-bold tracking-tight text-foreground">{formatCurrency(stats?.totalVolumeUsd)}</div>
            )}
          </CardContent>
        </Card>
        
        <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Transactions</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-3xl font-bold tracking-tight text-foreground">{stats?.totalTransactions || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Successful</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-3xl font-bold tracking-tight text-foreground">{stats?.successfulTransactions || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-3xl font-bold tracking-tight text-foreground">{stats?.pendingTransactions || 0}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm col-span-4">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">Recent Transactions</CardTitle>
            <CardDescription>Your latest payment activity.</CardDescription>
          </div>
          <Link href="/transactions">
            <Button variant="ghost" size="sm" className="text-primary">View all</Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="relative w-full overflow-auto">
            {isLoadingTx ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center justify-between">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-[250px]" />
                      <Skeleton className="h-4 w-[200px]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : txData?.items?.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <CreditCard className="h-10 w-10 mb-4 text-muted-foreground/50" />
                <p>No transactions yet.</p>
                <p className="text-sm mt-1">Create a payment link to get started.</p>
                <Link href="/create-payment">
                  <Button variant="outline" className="mt-4">Create Payment</Button>
                </Link>
              </div>
            ) : (
              <table className="w-full caption-bottom text-sm text-left">
                <thead className="[&_tr]:border-b border-border/50 text-muted-foreground">
                  <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                    <th className="h-12 px-4 align-middle font-medium">ID</th>
                    <th className="h-12 px-4 align-middle font-medium">Amount</th>
                    <th className="h-12 px-4 align-middle font-medium">Currency</th>
                    <th className="h-12 px-4 align-middle font-medium">Net Amount</th>
                    <th className="h-12 px-4 align-middle font-medium">Status</th>
                    <th className="h-12 px-4 align-middle font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {txData?.items?.map((tx) => (
                    <tr key={tx.id} className="border-b border-border/30 transition-colors hover:bg-muted/30">
                      <td className="p-4 align-middle font-medium text-foreground">{tx.nowpaymentsPaymentId || `PG-${tx.id}`}</td>
                      <td className="p-4 align-middle">{formatCurrency(tx.amountUsd)}</td>
                      <td className="p-4 align-middle uppercase">{tx.currency}</td>
                      <td className="p-4 align-middle text-emerald-500 font-medium">{formatCurrency(tx.netAmountUsd)}</td>
                      <td className="p-4 align-middle">
                        <Badge variant="outline" className={`capitalize ${getStatusColor(tx.status)}`}>
                          {tx.status.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="p-4 align-middle text-right text-muted-foreground">
                        {format(new Date(tx.createdAt), 'MMM d, yyyy HH:mm')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
