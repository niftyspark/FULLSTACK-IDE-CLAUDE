import Link from 'next/link';
import {
  FolderOpen,
  Sparkles,
  CreditCard,
  Zap,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Welcome back! 👋</h1>
        <p className="mt-1 text-muted-foreground">
          Build your next app with Claude Sonnet 4.6 via 4EVERLAND AI.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          icon={<FolderOpen className="h-4 w-4" />}
          label="Total Projects"
          value="0"
        />
        <StatsCard
          icon={<CreditCard className="h-4 w-4" />}
          label="Credits Remaining"
          value="50"
        />
        <StatsCard
          icon={<Zap className="h-4 w-4" />}
          label="Total Generations"
          value="0"
        />
        <StatsCard
          icon={<Sparkles className="h-4 w-4" />}
          label="Current Plan"
          value="Free"
        />
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/projects/new">
            <Card className="group cursor-pointer transition-all hover:border-purple-500/50 hover:shadow-lg">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-500/10">
                  <Plus className="h-6 w-6 text-purple-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">New Project</h3>
                  <p className="text-sm text-muted-foreground">
                    Create a new AI-generated app
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </CardContent>
            </Card>
          </Link>

          <Link href="/projects">
            <Card className="group cursor-pointer transition-all hover:border-blue-500/50 hover:shadow-lg">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-500/10">
                  <FolderOpen className="h-6 w-6 text-blue-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">My Projects</h3>
                  <p className="text-sm text-muted-foreground">
                    View and manage your projects
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </CardContent>
            </Card>
          </Link>

          <Link href="/billing">
            <Card className="group cursor-pointer transition-all hover:border-green-500/50 hover:shadow-lg">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10">
                  <CreditCard className="h-6 w-6 text-green-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">Upgrade Plan</h3>
                  <p className="text-sm text-muted-foreground">
                    Get more credits and features
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            Your AI Model
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">Claude Sonnet 4.6</p>
              <p className="text-sm text-muted-foreground">
                Anthropic&apos;s powerful coding model via 4EVERLAND AI RPC.
                Excellent at full-stack app generation, debugging, and refactoring.
              </p>
            </div>
            <Badge variant="secondary">3 credits/generation</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatsCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-2 text-muted-foreground">
          {icon}
          <span className="text-sm">{label}</span>
        </div>
        <p className="mt-2 text-3xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}
