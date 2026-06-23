import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app-shell";
import { correlationFeatures, correlationMatrix } from "@/lib/mock-data";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { ChartContainer as ResponsiveContainer } from "@/components/chart-container";

export const Route = createFileRoute("/profiling")({
  head: () => ({ meta: [{ title: "Data Profiling — Aegis Credit" }] }),
  component: Profiling,
});

const missing = [
  { col: "employment_tenure", missing: 4.2 },
  { col: "co_borrower_income", missing: 11.6 },
  { col: "ltv", missing: 0.3 },
  { col: "region_code", missing: 0.0 },
  { col: "macro_overlay", missing: 7.8 },
  { col: "delinquency_flag", missing: 0.1 },
];

const classDist = [
  { name: "Performing", value: 84 },
  { name: "Default", value: 16 },
];

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
      {sub && <div className="text-[11px] text-muted-foreground">{sub}</div>}
    </div>
  );
}

function Profiling() {
  return (
    <div className="space-y-8">
      <PageHeader title="Data Profiling" description="Schema, quality, balance and correlation diagnostics for the active dataset." />

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Rows" value="218,430" sub="loan_portfolio_2026Q2" />
        <Stat label="Columns" value="38" sub="22 numeric · 16 categorical" />
        <Stat label="Missing cells" value="2.4%" sub="Below 5% threshold" />
        <Stat label="Duplicates" value="412" sub="0.18% — auto-dropped" />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-6 shadow-elegant">
          <h2 className="text-base font-semibold">Missing values</h2>
          <p className="text-xs text-muted-foreground">Top columns by missing rate</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={missing} layout="vertical" margin={{ left: 30, right: 20 }}>
                <CartesianGrid stroke="oklch(0.92 0.005 240)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} fontSize={11} unit="%" />
                <YAxis type="category" dataKey="col" tickLine={false} axisLine={false} fontSize={11} width={140} />
                <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid oklch(0.92 0.005 240)" }} />
                <Bar dataKey="missing" fill="oklch(0.76 0.18 130)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-elegant">
          <h2 className="text-base font-semibold">Class distribution</h2>
          <p className="text-xs text-muted-foreground">Imbalance ratio 5.25 : 1</p>
          <div className="mt-2 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={classDist} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  <Cell fill="oklch(0.76 0.18 130)" />
                  <Cell fill="oklch(0.6 0.22 27)" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" /> Performing 84%</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-destructive/80" /> Default 16%</span>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-6 shadow-elegant">
        <h2 className="text-base font-semibold">Correlation heatmap</h2>
        <p className="text-xs text-muted-foreground">Pearson · numeric features</p>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full border-collapse text-xs">
            <thead>
              <tr>
                <th className="p-2"></th>
                {correlationFeatures.map((f) => (
                  <th key={f} className="p-2 text-left font-medium text-muted-foreground">
                    {f}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {correlationMatrix.map((row, i) => (
                <tr key={i}>
                  <td className="p-2 font-medium text-muted-foreground">{correlationFeatures[i]}</td>
                  {row.map((v, j) => {
                    const abs = Math.abs(v);
                    const bg = v >= 0
                      ? `oklch(0.76 ${0.18 * abs} 130 / ${0.15 + abs * 0.65})`
                      : `oklch(0.6 ${0.22 * abs} 27 / ${0.15 + abs * 0.5})`;
                    return (
                      <td key={j} className="p-1">
                        <div
                          className="flex h-10 w-14 items-center justify-center rounded-md font-medium tabular-nums"
                          style={{ background: bg, color: abs > 0.5 ? "white" : "inherit" }}
                        >
                          {v.toFixed(2)}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
