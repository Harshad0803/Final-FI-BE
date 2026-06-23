import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app-shell";
import { UploadCloud, FileSpreadsheet, Sparkles, CheckCircle2 } from "lucide-react";
import { useRef, useState } from "react";

export const Route = createFileRoute("/data-upload")({
  head: () => ({ meta: [{ title: "Data Upload — Aegis Credit" }] }),
  component: DataUpload,
});

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

function DataUpload() {
  const [progress, setProgress] = useState(0);
  const [file, setFile] = useState<{
    name: string;
    size: string;
    rows: number;
    cols?: number;
    hash?: string;
    status?: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (selectedFile: File) => {
    setError(null);
    setIsUploading(true);
    setProgress(0);
    setFile({
      name: selectedFile.name,
      size: formatBytes(selectedFile.size),
      rows: 0,
      status: "Uploading and validating schema…",
    });

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("http://localhost:8000/data/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const payload = await response.text();
        let message = response.statusText;
        try {
          const json = JSON.parse(payload);
          message = json.detail ?? message;
        } catch {
          // ignore parse errors
        }
        throw new Error(message || "Upload failed");
      }

      const data = await response.json();
      setFile({
        name: selectedFile.name,
        size: formatBytes(selectedFile.size),
        rows: data.rows,
        cols: data.cols,
        status: "Schema validated",
      });
      setProgress(100);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setError(message);
      setProgress(0);
      setFile(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSynthetic = async () => {
    setError(null);
    setIsUploading(true);
    setProgress(0);
    setFile({
      name: "synthetic_portfolio.csv",
      size: "Generating…",
      rows: 0,
      status: "Generating synthetic dataset…",
    });

    try {
      const response = await fetch("http://localhost:8000/data/synthetic?n_samples=2000");
      if (!response.ok) {
        throw new Error(response.statusText || "Synthetic generation failed");
      }
      const data = await response.json();
      setFile({
        name: "synthetic_portfolio.csv",
        size: `${data.cols} columns`,
        rows: data.rows,
        cols: data.cols,
        status: "Dataset ready",
      });
      setProgress(100);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Synthetic generation failed";
      setError(message);
      setProgress(0);
      setFile(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileSelect = (selectedFile: File) => {
    handleUpload(selectedFile);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Data Upload"
        description="Bring in loan tape, exposure, or scoring datasets. CSV and XLSX up to 5 GB."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div
          className="lg:col-span-2 group relative cursor-pointer rounded-2xl border-2 border-dashed border-border bg-card p-10 text-center transition-colors hover:border-primary/60 hover:bg-primary/5"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) handleFileSelect(f);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
          />
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary shadow-elegant transition-transform group-hover:scale-105">
            <UploadCloud className="h-8 w-8 text-primary-foreground" />
          </div>
          <h3 className="mt-5 text-lg font-semibold">Drop CSV or XLSX here</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Or click to browse. We'll auto-detect schema and run profiling.
          </p>
          <div className="mt-4 flex justify-center gap-2 text-[11px] text-muted-foreground">
            <span className="rounded-full border border-border bg-background px-2 py-0.5">CSV</span>
            <span className="rounded-full border border-border bg-background px-2 py-0.5">XLSX</span>
            <span className="rounded-full border border-border bg-background px-2 py-0.5">Parquet (beta)</span>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-elegant">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Synthetic dataset</h3>
              <p className="text-xs text-muted-foreground">No data? Generate a realistic loan tape.</p>
            </div>
          </div>
          <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
            <li>· 200k synthetic obligors, balanced default flag</li>
            <li>· IFRS 9 staging, macro overlay variables</li>
            <li>· Geographic + sector segmentation</li>
          </ul>
          <button
            onClick={handleSynthetic}
            className="mt-5 w-full rounded-lg border border-primary/30 bg-primary-soft px-3 py-2 text-sm font-medium text-foreground hover:bg-primary/20"
          >
            Generate dataset
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {file && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-elegant">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-background">
                <FileSpreadsheet className="h-6 w-6 text-primary" />
              </div>
              <div>
                <div className="font-medium">{file.name}</div>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span>{file.size}</span>
                  <span>{file.rows.toLocaleString()} rows{file.cols ? ` · ${file.cols} columns` : ""}</span>
                  {file.hash ? <span>SHA-256 {file.hash}</span> : null}
                </div>
              </div>
            </div>
            {progress >= 100 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary" /> Ready
              </span>
            )}
          </div>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full gradient-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
            <span>{file.status ?? (progress < 100 ? "Uploading and validating schema…" : "Schema validated")}</span>
            <span>{progress}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
