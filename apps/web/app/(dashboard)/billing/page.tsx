'use client';

import {
  CreditCard,
  Sparkles,
  Check,
  X,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { CREDIT_COSTS, PLAN_LIMITS } from '@shared/lib';

export default function BillingPage() {
  const currentPlan = 'free';
  const creditsBalance = 42;
  const creditsMax = PLAN_LIMITS.free.signupCredits;

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Billing & Credits</h1>
        <p className="mt-1 text-muted-foreground">
          Manage your plan and credits.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Credit Balance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2">
            <span className="text-5xl font-bold">{creditsBalance}</span>
            <span className="mb-1 text-muted-foreground">credits remaining</span>
          </div>
          <Progress
            value={(creditsBalance / creditsMax) * 100}
            className="mt-4 h-3"
          />
          <div className="mt-2 flex justify-between text-xs text-muted-foreground">
            <span>0 credits</span>
            <span>{creditsMax} credits</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Credit Costs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            <CostItem label="Generate App" cost={CREDIT_COSTS.APP_GENERATION} icon="✨" />
            <CostItem label="Modify Code" cost={CREDIT_COSTS.CODE_MODIFICATION} icon="✏️" />
            <CostItem label="Fix Bug" cost={CREDIT_COSTS.BUG_FIX} icon="🐛" />
            <CostItem label="Explain Code" cost={CREDIT_COSTS.CODE_EXPLANATION} icon="💡" />
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-semibold mb-4">Plans</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className={currentPlan === 'free' ? 'ring-2 ring-green-500/50' : ''}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Free</CardTitle>
                {currentPlan === 'free' && (
                  <Badge variant="outline" className="text-green-500 border-green-500/30">
                    Current Plan
                  </Badge>
                )}
              </div>
              <p className="text-3xl font-bold">
                $0<span className="text-sm font-normal text-muted-foreground">/month</span>
              </p>
            </CardHeader>
            <CardContent className="space-y-2">
              <PlanFeature included label={`${PLAN_LIMITS.free.signupCredits} credits on signup`} />
              <PlanFeature included label={`${PLAN_LIMITS.free.dailyRefillAmount} credits daily refill`} />
              <PlanFeature included label={`${PLAN_LIMITS.free.maxProjects} projects max`} />
              <PlanFeature included label={`${PLAN_LIMITS.free.maxVersionsPerProject} versions per project`} />
              <PlanFeature included={false} label="Export projects" />
              <PlanFeature included label="Claude Sonnet 4.6" />
            </CardContent>
          </Card>

          <Card className="relative border-purple-500/30">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <Badge className="bg-purple-500">Most Popular</Badge>
            </div>
            <CardHeader>
              <CardTitle className="text-lg">Pro</CardTitle>
              <p className="text-3xl font-bold">
                $19<span className="text-sm font-normal text-muted-foreground">/month</span>
              </p>
            </CardHeader>
            <CardContent className="space-y-2">
              <PlanFeature included label={`${PLAN_LIMITS.pro.monthlyCredits} credits/month`} />
              <PlanFeature included label="Unlimited projects" />
              <PlanFeature included label="Unlimited versions" />
              <PlanFeature included label="Export projects" />
              <PlanFeature included label="Priority support" />
              <PlanFeature included label="Claude Sonnet 4.6" />

              <Separator className="my-4" />

              <Button className="w-full" size="lg">
                <Sparkles className="mr-2 h-4 w-4" />
                Upgrade to Pro
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function CostItem({ label, cost, icon }: { label: string; cost: number; icon: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border p-3">
      <div className="flex items-center gap-2">
        <span>{icon}</span>
        <span className="text-sm">{label}</span>
      </div>
      <Badge variant="secondary">{cost} credit{cost !== 1 ? 's' : ''}</Badge>
    </div>
  );
}

function PlanFeature({ included, label }: { included: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {included ? (
        <Check className="h-4 w-4 text-green-500 shrink-0" />
      ) : (
        <X className="h-4 w-4 text-muted-foreground shrink-0" />
      )}
      <span className={included ? '' : 'text-muted-foreground'}>{label}</span>
    </div>
  );
}
