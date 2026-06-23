import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app-shell";
import { CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/preprocessing")({
  head: () => ({ meta: [{ title: "Preprocessing — Aegis Credit" }] }),
  component: Preprocessing,
});

const steps = [
  { name: "Missing value imputation", detail: "Median for numeric · Mode for categorical · 12 columns affected" },
  { name: "Outlier winsorization", detail: "1st/99th percentile clipping on income, balance, LTV" },
  { name: "Categorical encoding", detail: "Target + WOE encoding · 16 features" },
  { name: "Scaling", detail: "StandardScaler on continuous features" },
  { name: "Train / valid / test split", detail: "70 / 15 / 15 — stratified on default flag · seed 42" },
  { name: "Class balancing", detail: "SMOTE on training fold only · target ratio 1:2" },
];

function Preprocessing() {
  return (
    <div className="space-y-8">
      <PageHeader title="Preprocessing" description="Reproducible transformations applied to the training dataset." />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {steps.map((s) => (
          <div key={s.name} className="rounded-xl border border-border bg-card p-5 shadow-elegant">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft">
                <CheckCircle2 className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="font-medium">{s.name}</div>
                <div className="mt-1 text-sm text-muted-foreground">{s.detail}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
