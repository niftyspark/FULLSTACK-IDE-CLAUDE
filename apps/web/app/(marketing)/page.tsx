import Link from 'next/link';
import { Sparkles, Code2, Eye, History, Download, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-purple-500" />
            <span className="text-xl font-bold">AI App Builder</span>
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            <Link href="/features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Features
            </Link>
            <Link href="/pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/sign-in">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/sign-up">
              <Button size="sm">Get Started Free</Button>
            </Link>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-32">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-b from-purple-500/10 via-transparent to-transparent" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="secondary" className="mb-6 animate-fade-in">
            <Sparkles className="mr-1 h-3 w-3" />
            Powered by Claude Sonnet 4.6 via 4EVERLAND
          </Badge>

          <h1 className="animate-slide-up text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Build Full-Stack Apps
            <br />
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              with AI in Seconds
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground animate-slide-up sm:text-xl"
             style={{ animationDelay: '100ms' }}>
            Describe your idea in plain English. Get a complete, runnable application
            with live preview, code editor, and version history.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center animate-slide-up"
               style={{ animationDelay: '200ms' }}>
            <Link href="/sign-up">
              <Button size="lg" className="h-12 px-8 text-base">
                <Sparkles className="mr-2 h-4 w-4" />
                Start Building Free
              </Button>
            </Link>
            <Link href="/features">
              <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                See How It Works
              </Button>
            </Link>
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            No credit card required · 50 free credits · Cancel anytime
          </p>
        </div>
      </section>

      <section className="py-20 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Everything You Need to Build
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              A complete development environment powered by AI.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={<Sparkles className="h-6 w-6 text-purple-400" />}
              title="AI Code Generation"
              description="Describe your app and Claude Sonnet 4.6 generates complete, runnable code — not snippets."
            />
            <FeatureCard
              icon={<Eye className="h-6 w-6 text-blue-400" />}
              title="Live In-Browser Preview"
              description="See your generated app running instantly with Sandpack. No build step needed."
            />
            <FeatureCard
              icon={<Code2 className="h-6 w-6 text-green-400" />}
              title="VS Code-like Editor"
              description="Edit code with Monaco Editor — the same engine that powers VS Code. Full IntelliSense."
            />
            <FeatureCard
              icon={<History className="h-6 w-6 text-yellow-400" />}
              title="Version History & Diff"
              description="Every AI generation creates a version. Compare, diff, and restore any previous version."
            />
            <FeatureCard
              icon={<Download className="h-6 w-6 text-red-400" />}
              title="Export & Download"
              description="Download your generated project as a ZIP file. Run it locally or deploy anywhere."
            />
            <FeatureCard
              icon={<CreditCard className="h-6 w-6 text-cyan-400" />}
              title="Pay-As-You-Go Credits"
              description="Start free with 50 credits. Upgrade to Pro for 500 credits/month and unlimited projects."
            />
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-32">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Ready to Build Your Next App?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Join thousands of developers using AI to build faster.
          </p>
          <Link href="/sign-up" className="mt-8 inline-block">
            <Button size="lg" className="h-12 px-8">
              Get Started Free
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-border/50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              <span className="font-semibold">AI App Builder</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} AI App Builder. Powered by 4EVERLAND AI.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-xl border border-border/50 bg-card p-6 transition-all hover:border-border hover:shadow-lg">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
        {icon}
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
