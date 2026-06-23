import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app-shell";
import { models } from "@/lib/mock-data";
import { CheckCircle2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/models")({
  head: () => ({ meta: [{ title: "Model Selection — Aegis Credit" }] }),
  component: ModelSelection,
});

function ModelSelection() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Model Selection"
        description="Recommendation cards ranked by AUC, with regulator-friendly trade-offs."
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {models.map((m) => (
          <div
            key={m.name}
            className={cn(
              "relative rounded-2xl border bg-card p-6 shadow-elegant transition-all hover:-translate-y-1",
              m.selected ? "border-primary/60 ring-2 ring-primary/20" : "border-border hover:border-primary/40",
            )}
          >
            {m.selected && (
              <span className="absolute -top-2.5 right-4 inline-flex items-center gap-1 rounded-full gradient-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground shadow-elegant">
                <Sparkles className="h-3 w-3" /> Champion
              </span>
            )}
            <div className="flex items-baseline justify-between">
              <h3 className="text-base font-semibold">{m.name}</h3>
              <span className="text-2xl font-semibold tabular-nums">{m.auc.toFixed(3)}</span>
            </div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Est. AUC</div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">Strengths</dt>
                <dd className="mt-0.5 text-foreground/90">{m.strengths}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">Weaknesses</dt>
                <dd className="mt-0.5 text-foreground/90">{m.weaknesses}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">Suitability</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 text-foreground/90">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> {m.suitability}
                </dd>
              </div>
            </dl>

            <button
              className={cn(
                "mt-5 w-full rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                m.selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:border-primary/40 hover:bg-primary-soft",
              )}
            >
              {m.selected ? "Selected as champion" : "Promote to champion"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
