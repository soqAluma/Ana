import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Shield, Globe } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col overflow-hidden relative">
      {/* Background gradients */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background pointer-events-none" />
      
      <header className="px-6 py-4 flex items-center justify-between border-b border-border/40 relative z-10 bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL.replace(/\/$/, "")}/logo.svg`} alt="PayGateway Logo" className="w-8 h-8 text-primary" />
          <span className="font-semibold text-xl tracking-tight">PayGateway</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/sign-in" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Sign in
          </Link>
          <Link href="/sign-up">
            <Button size="sm" className="rounded-full px-6">Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center relative z-10 px-6 py-20 text-center">
        <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm text-primary mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
          Now accepting 50+ cryptocurrencies
        </div>
        
        <h1 className="max-w-4xl text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-tight animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
          Accept crypto payments with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">absolute precision</span>.
        </h1>
        
        <p className="max-w-2xl text-xl text-muted-foreground mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
          The professional gateway for modern merchants. Connect your NOWPayments API key and start accepting borderless payments in minutes with enterprise-grade reliability.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300">
          <Link href="/sign-up">
            <Button size="lg" className="rounded-full px-8 h-14 text-base gap-2 hover:scale-105 transition-transform">
              Start Processing <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/sign-in">
            <Button size="lg" variant="outline" className="rounded-full px-8 h-14 text-base border-border/50 hover:bg-accent/50">
              View Dashboard
            </Button>
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-32 max-w-5xl w-full text-left">
          <div className="p-6 rounded-2xl border border-border/40 bg-card/40 backdrop-blur-sm">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Instant Settlement</h3>
            <p className="text-muted-foreground text-sm">Funds are sent directly to your wallet. No holding periods, no unnecessary delays.</p>
          </div>
          <div className="p-6 rounded-2xl border border-border/40 bg-card/40 backdrop-blur-sm">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Enterprise Security</h3>
            <p className="text-muted-foreground text-sm">Non-custodial architecture means we never touch your funds. You remain in complete control.</p>
          </div>
          <div className="p-6 rounded-2xl border border-border/40 bg-card/40 backdrop-blur-sm">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <Globe className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Global Reach</h3>
            <p className="text-muted-foreground text-sm">Accept payments from anywhere in the world without worrying about currency conversion fees or chargebacks.</p>
          </div>
        </div>
      </main>

      <footer className="py-8 border-t border-border/40 text-center text-sm text-muted-foreground relative z-10 bg-background/80 backdrop-blur-sm">
        <p>&copy; {new Date().getFullYear()} PayGateway. Powered by NOWPayments.</p>
      </footer>
    </div>
  );
}
