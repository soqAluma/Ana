import { useState } from "react";
import { useGetMyTransactions, getGetMyTransactionsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Loader2, ArrowUpRight, Copy, ExternalLink, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function Transactions() {
  const { toast } = useToast();
  const [page, setPage] = useState(0);
  const limit = 20;

  const { data, isLoading, isFetching } = useGetMyTransactions(
    { limit, offset: page * limit },
    { query: { queryKey: getGetMyTransactionsQueryKey({ limit, offset: page * limit }) } }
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

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500 h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Transactions</h1>
          <p className="text-muted-foreground mt-1">Detailed history of all your payment activity.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search ID..." className="pl-9 bg-card/50" disabled />
        </div>
      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : data?.items?.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <p>No transactions found.</p>
            </div>
          ) : (
            <table className="w-full caption-bottom text-sm text-left">
              <thead className="[&_tr]:border-b border-border/50 text-muted-foreground sticky top-0 bg-card/90 backdrop-blur-md z-10">
                <tr className="border-b transition-colors">
                  <th className="h-12 px-6 align-middle font-medium whitespace-nowrap">Payment ID</th>
                  <th className="h-12 px-6 align-middle font-medium whitespace-nowrap">Status</th>
                  <th className="h-12 px-6 align-middle font-medium text-right whitespace-nowrap">Gross Vol.</th>
                  <th className="h-12 px-6 align-middle font-medium text-right whitespace-nowrap text-primary">Net Amount</th>
                  <th className="h-12 px-6 align-middle font-medium whitespace-nowrap">Currency</th>
                  <th className="h-12 px-6 align-middle font-medium whitespace-nowrap">Description</th>
                  <th className="h-12 px-6 align-middle font-medium whitespace-nowrap">Date</th>
                  <th className="h-12 px-6 align-middle font-medium w-[50px]"></th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {data?.items?.map((tx) => (
                  <tr key={tx.id} className="border-b border-border/30 transition-colors hover:bg-muted/30 group">
                    <td className="p-6 align-middle font-medium text-foreground">
                      <div className="flex items-center gap-2">
                        <span className="truncate max-w-[120px]" title={tx.nowpaymentsPaymentId || `PG-${tx.id}`}>
                          {tx.nowpaymentsPaymentId || `PG-${tx.id}`}
                        </span>
                        {(tx.nowpaymentsPaymentId) && (
                           <button 
                             onClick={() => {
                               navigator.clipboard.writeText(tx.nowpaymentsPaymentId as string);
                               toast({ description: "Copied ID" });
                             }}
                             className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                           >
                             <Copy className="w-3 h-3" />
                           </button>
                        )}
                      </div>
                    </td>
                    <td className="p-6 align-middle">
                      <Badge variant="outline" className={`capitalize ${getStatusColor(tx.status)} whitespace-nowrap`}>
                        {tx.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="p-6 align-middle text-right text-muted-foreground whitespace-nowrap">{formatCurrency(tx.amountUsd)}</td>
                    <td className="p-6 align-middle text-right text-emerald-500 font-medium whitespace-nowrap">{formatCurrency(tx.netAmountUsd)}</td>
                    <td className="p-6 align-middle uppercase font-medium text-muted-foreground whitespace-nowrap">{tx.currency}</td>
                    <td className="p-6 align-middle text-muted-foreground max-w-[200px] truncate" title={tx.description || ""}>
                      {tx.description || "-"}
                    </td>
                    <td className="p-6 align-middle text-muted-foreground whitespace-nowrap">
                      {format(new Date(tx.createdAt), 'MMM d, yyyy HH:mm')}
                    </td>
                    <td className="p-6 align-middle">
                      {tx.paymentUrl && (
                        <a href={tx.paymentUrl} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        
        {/* Pagination */}
        {totalPages > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-border/40 bg-muted/10">
            <div className="text-sm text-muted-foreground">
              Showing <span className="font-medium text-foreground">{page * limit + 1}</span> to <span className="font-medium text-foreground">{Math.min((page + 1) * limit, data?.total || 0)}</span> of <span className="font-medium text-foreground">{data?.total}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0 || isFetching}
                className="h-8"
              >
                Previous
              </Button>
              <div className="text-sm font-medium px-2">{page + 1} / {totalPages}</div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1 || isFetching}
                className="h-8"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
