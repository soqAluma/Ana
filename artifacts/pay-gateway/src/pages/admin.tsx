import { useState } from "react";
import { useGetAdminStats, getGetAdminStatsQueryKey, useGetCommission, getGetCommissionQueryKey, useUpdateCommission } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Users, Activity, DollarSign, Percent, ShieldCheck } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newRate, setNewRate] = useState<string>("");
  
  const { data: stats, isLoading: isLoadingStats } = useGetAdminStats(undefined, {
    query: { queryKey: getGetAdminStatsQueryKey() }
  });

  const { data: commission, isLoading: isLoadingComm } = useGetCommission(undefined, {
    query: { queryKey: getGetCommissionQueryKey() }
  });

  const updateComm = useUpdateCommission();

  const handleUpdateCommission = () => {
    const rate = parseFloat(newRate);
    if (isNaN(rate) || rate < 0 || rate > 100) {
      toast({ title: "Invalid Rate", description: "Commission must be a percentage between 0 and 100.", variant: "destructive" });
      return;
    }

    updateComm.mutate({ data: { commissionRate: rate } }, {
      onSuccess: () => {
        toast({ title: "Rate Updated", description: `Platform commission is now ${rate}%.` });
        setNewRate("");
        queryClient.invalidateQueries({ queryKey: getGetCommissionQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
      },
      onError: (error) => {
        toast({ title: "Update Failed", description: error.error || "An error occurred.", variant: "destructive" });
      }
    });
  };

  const formatCurrency = (val?: number) => {
    if (val === undefined) return "$0.00";
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  return (
    <div className="flex flex-col gap-8 max-w-6xl animate-in fade-in duration-500">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <ShieldCheck className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Admin Control</h1>
          <p className="text-muted-foreground mt-1">Platform overview and global configuration.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-3xl font-bold tracking-tight text-emerald-500">{formatCurrency(stats?.totalCommissionEarnedUsd)}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Net profit collected</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Network Volume</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-3xl font-bold tracking-tight text-foreground">{formatCurrency(stats?.totalVolumeUsd)}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Total processed across all merchants</p>
          </CardContent>
        </Card>
        
        <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Merchants</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-3xl font-bold tracking-tight text-foreground">
                {stats?.activeMerchants} <span className="text-xl text-muted-foreground font-normal">/ {stats?.totalMerchants}</span>
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Connected valid API keys</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Transactions</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-3xl font-bold tracking-tight text-foreground">{stats?.totalTransactions}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Platform wide payments</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
          <CardHeader className="border-b border-border/30 bg-muted/20 pb-4">
            <div className="flex items-center gap-2 text-primary mb-1">
              <Percent className="w-5 h-5" />
              <CardTitle className="text-lg">Commission Control</CardTitle>
            </div>
            <CardDescription>Set the global platform fee charged on every successful transaction.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-8 p-6 rounded-xl bg-background border border-border/50">
              <div>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Current Rate</p>
                {isLoadingComm ? (
                  <Skeleton className="h-10 w-24 mt-2" />
                ) : (
                  <div className="text-4xl font-bold text-primary mt-1">{commission?.commissionRate}%</div>
                )}
              </div>
              <div className="text-right text-sm text-muted-foreground max-w-[200px]">
                Applied automatically to all new payments created on the platform.
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">Update Rate (%)</label>
              <div className="flex gap-3">
                <Input 
                  type="number" 
                  step="0.1" 
                  min="0" 
                  max="100" 
                  placeholder="e.g. 2.5" 
                  value={newRate}
                  onChange={(e) => setNewRate(e.target.value)}
                  className="bg-background/50 text-lg h-12"
                />
                <Button 
                  onClick={handleUpdateCommission}
                  disabled={!newRate || updateComm.isPending}
                  className="h-12 px-8 font-medium shadow-sm"
                >
                  {updateComm.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Update
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm flex items-center justify-center p-8 text-center text-muted-foreground border-dashed">
          <div className="max-w-xs">
             <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
             <h3 className="font-medium text-foreground mb-2">Merchant & Ledger Views</h3>
             <p className="text-sm">Detailed admin tables for merchants and global transactions are available via API. UI implementation pending in upcoming release.</p>
          </div>
        </Card>
      </div>

    </div>
  );
}
