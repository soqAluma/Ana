import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreatePayment, useGetMyMerchant, getGetMyMerchantQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowRight, Wallet, ExternalLink, AlertTriangle } from "lucide-react";
import { Link } from "wouter";

// Supported common currencies for NOWPayments, usually they support more but keeping it bounded
const SUPPORTED_CURRENCIES = [
  { value: "btc", label: "Bitcoin (BTC)" },
  { value: "eth", label: "Ethereum (ETH)" },
  { value: "usdttrc20", label: "USDT (TRC20)" },
  { value: "usdtbsc", label: "USDT (BEP20)" },
  { value: "usdterc20", label: "USDT (ERC20)" },
  { value: "usdc", label: "USDC (ERC20)" },
  { value: "doge", label: "Dogecoin (DOGE)" },
  { value: "ltc", label: "Litecoin (LTC)" },
  { value: "sol", label: "Solana (SOL)" }
];

const paymentSchema = z.object({
  amountUsd: z.coerce.number().positive("Amount must be greater than 0"),
  currency: z.string().min(1, "Currency is required"),
  description: z.string().optional(),
  successUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  cancelUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

export default function CreatePayment() {
  const { toast } = useToast();
  const [createdPaymentUrl, setCreatedPaymentUrl] = useState<string | null>(null);

  const { data: merchant, isLoading: isMerchantLoading } = useGetMyMerchant(undefined, {
    query: { queryKey: getGetMyMerchantQueryKey() }
  });

  const createPayment = useCreatePayment();

  const form = useForm<z.infer<typeof paymentSchema>>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amountUsd: 10.00,
      currency: "usdttrc20",
      description: "",
      successUrl: "",
      cancelUrl: ""
    },
  });

  const onSubmit = (values: z.infer<typeof paymentSchema>) => {
    // clean empty strings for optional URL fields
    const data = {
      ...values,
      successUrl: values.successUrl || undefined,
      cancelUrl: values.cancelUrl || undefined,
    };

    createPayment.mutate({ data }, {
      onSuccess: (res) => {
        toast({ title: "Payment Created", description: "Payment link generated successfully." });
        if (res.paymentUrl) {
          setCreatedPaymentUrl(res.paymentUrl);
        }
      },
      onError: (error) => {
        toast({ title: "Failed to create payment", description: error.error || "An error occurred.", variant: "destructive" });
      }
    });
  };

  const isConfigured = merchant?.apiKeyVerified;

  if (isMerchantLoading) {
    return <div className="flex items-center justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!isConfigured) {
    return (
      <div className="flex flex-col gap-8 max-w-2xl animate-in fade-in duration-500 mx-auto mt-8">
        <Card className="border-amber-500/30 bg-amber-500/5 shadow-md">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6 text-amber-500" />
            </div>
            <CardTitle className="text-xl">Gateway Not Configured</CardTitle>
            <CardDescription className="text-base mt-2">
              You need to connect your NOWPayments API key before you can generate payment links.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center pt-6">
            <Link href="/settings">
              <Button className="rounded-full shadow-sm gap-2 bg-amber-500 hover:bg-amber-600 text-amber-950">
                Go to Settings <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-3xl animate-in fade-in duration-500 mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Create Payment</h1>
        <p className="text-muted-foreground mt-1">Generate a crypto payment link for your customer.</p>
      </div>

      {createdPaymentUrl ? (
        <Card className="bg-emerald-950/20 border-emerald-500/30 shadow-lg overflow-hidden">
          <div className="h-1 w-full bg-emerald-500"></div>
          <CardHeader className="text-center pb-2 pt-8">
            <div className="mx-auto w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4">
              <Wallet className="w-8 h-8 text-emerald-500" />
            </div>
            <CardTitle className="text-2xl text-emerald-50">Payment Ready</CardTitle>
            <CardDescription className="text-emerald-500/70 text-base">
              Link generated successfully. Share this with your customer.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center p-8">
            <div className="w-full bg-background/80 border border-emerald-500/20 p-4 rounded-xl flex items-center gap-3">
              <Input readOnly value={createdPaymentUrl} className="bg-transparent border-none font-mono focus-visible:ring-0 px-0 h-auto" />
              <Button size="sm" variant="secondary" onClick={() => {
                navigator.clipboard.writeText(createdPaymentUrl);
                toast({ title: "Copied", description: "Payment link copied to clipboard" });
              }}>Copy</Button>
            </div>
            <div className="mt-8 flex gap-4 w-full justify-center">
              <Button variant="outline" className="border-emerald-500/30 hover:bg-emerald-500/10" onClick={() => {
                setCreatedPaymentUrl(null);
                form.reset();
              }}>Create Another</Button>
              <Button asChild className="bg-emerald-500 hover:bg-emerald-600 text-emerald-950 gap-2">
                <a href={createdPaymentUrl} target="_blank" rel="noreferrer">
                  Open Link <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="border-b border-border/30 bg-muted/20 pb-4">
            <CardTitle>Payment Details</CardTitle>
            <CardDescription>Enter the amount in USD and select the crypto currency.</CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="pt-6 grid gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="amountUsd"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-foreground">Amount (USD) <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                            <Input type="number" step="0.01" min="0.01" className="pl-7 bg-background/50 h-12 text-lg" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-foreground">Settle Currency <span className="text-destructive">*</span></FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-background/50 h-12">
                              <SelectValue placeholder="Select currency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {SUPPORTED_CURRENCIES.map(c => (
                              <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Order Description <span className="text-muted-foreground font-normal">(Optional)</span></FormLabel>
                      <FormControl>
                        <Textarea placeholder="e.g. Invoice #12345" className="bg-background/50 resize-none" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-4 pt-4 border-t border-border/30">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Redirect URLs (Optional)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="successUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Success URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://yourstore.com/success" className="bg-background/50 text-sm" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="cancelUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Cancel URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://yourstore.com/cancel" className="bg-background/50 text-sm" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

              </CardContent>
              <CardFooter className="border-t border-border/30 bg-muted/10 py-5 flex justify-end">
                <Button type="submit" disabled={createPayment.isPending} size="lg" className="w-full sm:w-auto min-w-[200px] shadow-md gap-2">
                  {createPayment.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  Generate Payment Link <ArrowRight className="w-4 h-4" />
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
      )}
    </div>
  );
}
