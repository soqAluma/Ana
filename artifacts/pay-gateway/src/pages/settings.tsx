import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetMyMerchant, getGetMyMerchantQueryKey, useUpdateMyMerchant, useVerifyNowpaymentsKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, AlertCircle, KeyRound, Store } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const profileSchema = z.object({
  shopName: z.string().min(2, "Shop name must be at least 2 characters").max(50),
});

const apiKeySchema = z.object({
  apiKey: z.string().min(20, "API Key must be at least 20 characters").max(100),
});

export default function Settings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [verifying, setVerifying] = useState(false);

  const { data: merchant, isLoading } = useGetMyMerchant(undefined, {
    query: { queryKey: getGetMyMerchantQueryKey() }
  });

  const updateMerchant = useUpdateMyMerchant();
  const verifyKey = useVerifyNowpaymentsKey();

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      shopName: "",
    },
  });

  const apiForm = useForm<z.infer<typeof apiKeySchema>>({
    resolver: zodResolver(apiKeySchema),
    defaultValues: {
      apiKey: "",
    },
  });

  useEffect(() => {
    if (merchant) {
      profileForm.reset({
        shopName: merchant.shopName || "",
      });
      apiForm.reset({
        apiKey: merchant.nowpaymentsApiKey || "",
      });
    }
  }, [merchant, profileForm, apiForm]);

  const onProfileSubmit = (values: z.infer<typeof profileSchema>) => {
    updateMerchant.mutate({ data: { shopName: values.shopName } }, {
      onSuccess: () => {
        toast({ title: "Profile updated", description: "Your shop name has been saved." });
        queryClient.invalidateQueries({ queryKey: getGetMyMerchantQueryKey() });
      },
      onError: (error) => {
        toast({ title: "Failed to update profile", description: error.error || "An error occurred.", variant: "destructive" });
      }
    });
  };

  const onApiSubmit = (values: z.infer<typeof apiKeySchema>) => {
    setVerifying(true);
    
    // First update the key
    updateMerchant.mutate({ data: { nowpaymentsApiKey: values.apiKey } }, {
      onSuccess: () => {
        // Then verify it
        verifyKey.mutate({ data: { apiKey: values.apiKey } }, {
          onSuccess: (res) => {
            setVerifying(false);
            if (res.valid) {
              toast({ title: "API Key Validated", description: "Your NOWPayments key is working correctly.", className: "bg-emerald-950 border-emerald-800 text-emerald-50" });
            } else {
              toast({ title: "API Key Invalid", description: res.message || "Failed to connect to NOWPayments.", variant: "destructive" });
            }
            queryClient.invalidateQueries({ queryKey: getGetMyMerchantQueryKey() });
          },
          onError: (error) => {
            setVerifying(false);
            toast({ title: "Verification Failed", description: "An error occurred during verification.", variant: "destructive" });
            queryClient.invalidateQueries({ queryKey: getGetMyMerchantQueryKey() });
          }
        });
      },
      onError: (error) => {
        setVerifying(false);
        toast({ title: "Failed to save key", description: error.error || "An error occurred.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your store details and payment gateway connection.</p>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-[300px] w-full rounded-xl" />
          <Skeleton className="h-[300px] w-full rounded-xl" />
        </div>
      ) : (
        <div className="grid gap-6">
          {/* Store Profile */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm overflow-hidden">
            <CardHeader className="border-b border-border/30 bg-muted/20 pb-4">
              <div className="flex items-center gap-2 text-primary mb-1">
                <Store className="w-5 h-5" />
                <CardTitle className="text-lg">Store Profile</CardTitle>
              </div>
              <CardDescription>Your public store identifier used on payment pages.</CardDescription>
            </CardHeader>
            <Form {...profileForm}>
              <form onSubmit={profileForm.handleSubmit(onProfileSubmit)}>
                <CardContent className="pt-6">
                  <FormField
                    control={profileForm.control}
                    name="shopName"
                    render={({ field }) => (
                      <FormItem className="max-w-md">
                        <FormLabel>Shop Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Acme Corp" className="bg-background/50" {...field} />
                        </FormControl>
                        <FormDescription>
                          This name will be visible to your customers during checkout.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter className="border-t border-border/30 bg-muted/10 py-4 justify-end">
                  <Button type="submit" disabled={updateMerchant.isPending && !verifying} className="w-full sm:w-auto">
                    {(updateMerchant.isPending && !verifying) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Save Changes
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>

          {/* NOWPayments Integration */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm overflow-hidden relative">
            {/* Status indicator line on the left */}
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${merchant?.apiKeyVerified ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
            
            <CardHeader className="border-b border-border/30 bg-muted/20 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-primary mb-1">
                  <KeyRound className="w-5 h-5" />
                  <CardTitle className="text-lg">NOWPayments Integration</CardTitle>
                </div>
                {merchant?.apiKeyVerified ? (
                  <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Connected
                  </Badge>
                ) : (
                  <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                    <AlertCircle className="w-3 h-3 mr-1" /> Not Configured
                  </Badge>
                )}
              </div>
              <CardDescription>Connect your NOWPayments account to process crypto transactions.</CardDescription>
            </CardHeader>
            <Form {...apiForm}>
              <form onSubmit={apiForm.handleSubmit(onApiSubmit)}>
                <CardContent className="pt-6">
                  <FormField
                    control={apiForm.control}
                    name="apiKey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>API Key</FormLabel>
                        <FormControl>
                          <Input 
                            type="password" 
                            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" 
                            className="font-mono bg-background/50 max-w-lg" 
                            {...field} 
                          />
                        </FormControl>
                        <FormDescription className="text-xs">
                          Get this from your <a href="https://account.nowpayments.io/store-settings" target="_blank" rel="noreferrer" className="text-primary hover:underline">NOWPayments Store Settings</a> dashboard. We encrypt it securely.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter className="border-t border-border/30 bg-muted/10 py-4 justify-between flex-col sm:flex-row gap-4">
                  <p className="text-xs text-muted-foreground flex-1">
                    Clicking save will verify the key with NOWPayments automatically.
                  </p>
                  <Button type="submit" disabled={verifying} className="w-full sm:w-auto shadow-sm">
                    {verifying && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {verifying ? "Verifying..." : "Save & Verify"}
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        </div>
      )}
    </div>
  );
}
