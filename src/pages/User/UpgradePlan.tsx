import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Crown, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const UpgradePlan: React.FC = () => {
  const navigate = useNavigate();
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  const plans = [
    {
      name: "Free",
      price: "₹0",
      period: "/ month",
      description: "Core AI tools for personal productivity and learning.",
      features: [
        "Document Analyzer (up to 2 MB per file)",
        "AI Assistant with conversation memory",
        "Voice Studio (English & Hindi WAV export)",
        "Secure private cloud storage",
      ],
      cta: "Current Plan",
      current: true,
      highlight: false,
    },
    {
      name: "Pro",
      price: billing === "monthly" ? "₹499" : "₹399",
      period: "/ month",
      badge: "Most Popular",
      description: "Higher limits, larger files, and priority AI throughput.",
      features: [
        "Everything in Free",
        "Larger documents up to 20 MB",
        "Priority Gemini & Voice synthesis",
        "Export full Markdown & JSON reports",
        "Priority email support",
      ],
      cta: "Upgrade to Pro",
      current: false,
      highlight: true,
    },
    {
      name: "Team",
      price: billing === "monthly" ? "₹1,499" : "₹1,199",
      period: "/ month",
      description: "For teams sharing workspaces, documents, and audio assets.",
      features: [
        "Everything in Pro",
        "Dedicated storage & higher rate limits",
        "Shared team document library",
        "Custom onboarding & support",
      ],
      cta: "Contact for Team",
      current: false,
      highlight: false,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2.5">
            <Crown className="w-6 h-6 text-primary" />
            Upgrade to Pro
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Get higher document limits, faster indexing, and team-ready tools.
          </p>
        </div>

        <Tabs
          value={billing}
          onValueChange={(v) => setBilling(v as "monthly" | "annual")}
        >
          <TabsList className="h-10">
            <TabsTrigger value="monthly" className="text-xs sm:text-sm px-4">
              Monthly
            </TabsTrigger>
            <TabsTrigger value="annual" className="text-xs sm:text-sm px-4 gap-1.5">
              Annual
              <Badge
                variant="secondary"
                className="bg-emerald-500/15 text-emerald-500 border-0 text-[11px]"
              >
                Save 20%
              </Badge>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={cn(
              "relative flex flex-col justify-between transition-all",
              plan.highlight
                ? "border-primary/60 bg-gradient-to-b from-primary/10 via-card to-card shadow-lg shadow-primary/10"
                : "border-border bg-card"
            )}
          >
            {plan.badge && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-primary text-primary-foreground px-3 py-0.5 text-xs font-semibold">
                  {plan.badge}
                </Badge>
              </div>
            )}

            <CardHeader className="pb-4">
              <CardTitle className="font-display text-xl font-bold">
                {plan.name}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{plan.description}</p>
              <div className="pt-3 flex items-baseline gap-1.5">
                <span className="font-display text-3xl sm:text-4xl font-bold text-foreground">
                  {plan.price}
                </span>
                <span className="text-sm text-muted-foreground">{plan.period}</span>
              </div>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col justify-between space-y-6">
              <ul className="space-y-3">
                {plan.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-sm text-foreground/90"
                  >
                    <div className="w-5 h-5 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3" />
                    </div>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <Button
                disabled={plan.current}
                variant={plan.highlight ? "default" : "outline"}
                className="w-full h-11 rounded-xl font-semibold gap-2"
                onClick={() =>
                  navigate(
                    `/contactUs?subject=${encodeURIComponent(
                      `Plan Upgrade: ${plan.name} (${billing})`
                    )}`
                  )
                }
              >
                {plan.cta}
                {!plan.current && <ArrowRight className="w-4 h-4" />}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default UpgradePlan;
