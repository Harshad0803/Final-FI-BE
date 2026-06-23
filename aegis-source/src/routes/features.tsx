import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app-shell";
import { featureImportance } from "@/lib/mock-data";
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { ChartContainer as ResponsiveContainer } from "@/components/chart-container";

export const Route = createFileRoute("/features")({
  head: () => ({ meta: [{ title: "Feature Engineering — Aegis Credit" }] }),
  component: Features,
});

const engineered = [
  { name: "dti_ratio", transform: "monthly_debt / monthly_income" },
  { name: "util_log", transform: "log1p(revolving_balance / credit_limit)" },
  { name: "tenure_buckets", transform: "binned employment tenure (4 buckets)" },
  { name: "macro_overlay_z", transform: "z-score of GDP & unemployment scenarios" },
  { name: "region_risk_idx", transform: "target encoding by region_code" },
];

const vif = [
  { feature: "dti_ratio", vif: 1.4 },
  { feature: "util_log", vif: 2.1 },
  { feature: "ltv", vif: 1.8 },
  { feature: "income_log", vif: 3.6 },
  { feature: "tenure_yrs", vif: 1.3 },
];

function Features() {
  return (
    <div className="space-y-8">
      <PageHeader title="Feature Engineering" description="Engineered features, multicollinearity diagnostics, and importance preview." />

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-6 shadow-elegant">
          <h2 className="text-base font-semibold">Engineered features</h2>
          <table className="mt-4 w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="pb-3">Name</th>
                <th className="pb-3">Transformation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {engineered.map((f) => (
                <tr key={f.name}>
                  <td className="py-2.5 font-mono text-xs">{f.name}</td>
                  <td className="py-2.5 text-muted-foreground">{f.transform}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-elegant">
          <h2 className="text-base font-semibold">Variance inflation factor</h2>
          <p className="text-xs text-muted-foreground">VIF &lt; 5 indicates acceptable multicollinearity</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vif}>
                <CartesianGrid stroke="oklch(0.92 0.005 240)" strokeDasharray="3 3" />
                <XAxis dataKey="feature" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid oklch(0.92 0.005 240)" }} />
                <Bar dataKey="vif" fill="oklch(0.76 0.18 130)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6 shadow-elegant">
        <h2 className="text-base font-semibold">Importance preview</h2>
        <p className="text-xs text-muted-foreground">Permutation importance on validation fold</p>
        <div className="mt-4 h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={featureImportance} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid stroke="oklch(0.92 0.005 240)" strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis type="category" dataKey="feature" tickLine={false} axisLine={false} fontSize={11} width={170} />
              <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid oklch(0.92 0.005 240)" }} />
              <Bar dataKey="value" fill="oklch(0.76 0.18 130)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
