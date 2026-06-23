import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app-shell";
import { trainingLogs } from "@/lib/mock-data";
import { CheckCircle2, Loader2, Pause } from "lucide-react";

export const Route = createFileRoute("/training")({
  head: () => ({ meta: [{ title: "Training — Aegis Credit" }] }),
  component: Training,
});

const hp = [
  { k: "n_estimators", v: "600" },
  { k: "max_depth", v: "6" },
  { k: "learning_rate", v: "0.05" },
  { k: "subsample", v: "0.85" },
  { k: "colsample_bytree", v: "0.8" },
  { k: "min_child_weight", v: "5" },
  { k: "reg_lambda", v: "1.2" },
  { k: "scale_pos_weight", v: "2.0" },
];

const comparison = [
  { model: "Logistic Regression", auc: 0.812, recall: 0.78, prec: 0.71, ks: 0.42 },
  { model: "Random Forest", auc: 0.851, recall: 0.79, prec: 0.74, ks: 0.49 },
  { model: "LightGBM", auc: 0.869, recall: 0.80, prec: 0.76, ks: 0.52 },
  { model: "XGBoost (champion)", auc: 0.873, recall: 0.81, prec: 0.77, ks: 0.54 },
];

function Training() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Training"
        description="Cross-validated training run for the XGBoost champion model."
        actions={
          <button className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium hover:border-primary/40">
            <Pause className="h-4 w-4" /> Pause
          </button>
        }
      />

      <section className="rounded-xl border border-border bg-card p-6 shadow-elegant">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-primary" /> Fold 4 of 5 in progress
            </h2>
            <p className="text-xs text-muted-foreground">Elapsed 01:12 · ETA 00:38</p>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="rounded-full bg-primary-soft px-2.5 py-1 font-medium">SMOTE on</span>
            <span className="rounded-full bg-primary-soft px-2.5 py-1 font-medium">5-fold stratified</span>
            <span className="rounded-full bg-primary-soft px-2.5 py-1 font-medium">70/15/15 split</span>
          </div>
        </div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full gradient-primary" style={{ width: "78%" }} />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-6 shadow-elegant">
          <h2 className="text-base font-semibold">Hyperparameters</h2>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {hp.map((p) => (
              <div key={p.k} className="contents">
                <dt className="text-muted-foreground">{p.k}</dt>
                <dd className="text-right font-mono">{p.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-border bg-sidebar p-6 font-mono text-xs text-sidebar-foreground shadow-elegant">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-sans text-sm font-semibold text-sidebar-foreground">Training logs</span>
            <span className="text-[10px] uppercase tracking-wider text-sidebar-foreground/60">live</span>
          </div>
          <div className="space-y-1.5">
            {trainingLogs.map((l, i) => (
              <div key={i} className="text-sidebar-foreground/80">
                {l}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6 shadow-elegant">
        <h2 className="text-base font-semibold">Model comparison</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="pb-3">Model</th>
                <th className="pb-3 text-right">AUC</th>
                <th className="pb-3 text-right">Recall</th>
                <th className="pb-3 text-right">Precision</th>
                <th className="pb-3 text-right">KS</th>
                <th className="pb-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {comparison.map((r) => (
                <tr key={r.model}>
                  <td className="py-3 font-medium">{r.model}</td>
                  <td className="py-3 text-right tabular-nums">{r.auc.toFixed(3)}</td>
                  <td className="py-3 text-right tabular-nums">{r.recall.toFixed(2)}</td>
                  <td className="py-3 text-right tabular-nums">{r.prec.toFixed(2)}</td>
                  <td className="py-3 text-right tabular-nums">{r.ks.toFixed(2)}</td>
                  <td className="py-3 text-right">
                    {r.model.includes("champion") && (
                      <CheckCircle2 className="ml-auto h-4 w-4 text-primary" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
