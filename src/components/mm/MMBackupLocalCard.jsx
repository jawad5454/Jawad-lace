import React, { useRef, useState } from "react";

export default function MMBackupLocalCard({ onClose }) {
  const fileInputRef = useRef(null);
  const [status, setStatus] = useState("");

  const collectLocalData = () => {
    const data = {};
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (!k) continue;
      data[k] = localStorage.getItem(k);
    }
    return { exportedAt: new Date().toISOString(), localStorage: data };
  };

  const handleExport = () => {
    try {
      const payload = JSON.stringify(collectLocalData(), null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `jawad-lace-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Local backup download ho gaya");
    } catch {
      setStatus("Export mein masla aaya");
    }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const entries = parsed?.localStorage && typeof parsed.localStorage === "object"
        ? parsed.localStorage
        : parsed;
      Object.entries(entries || {}).forEach(([k, v]) => {
        if (typeof v === "string") localStorage.setItem(k, v);
      });
      setStatus("Backup restore ho gaya — app reload karein");
    } catch {
      setStatus("Invalid backup file");
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between">
        <strong className="text-xs font-extrabold">Backup / Local</strong>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground">JSON</span>
          {onClose && (
            <button type="button" onClick={onClose} className="text-[11px] font-bold text-slate-700">
              Band
            </button>
          )}
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleExport}
          className="flex-1 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold"
        >
          Export Local
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 py-2 rounded-lg border border-border bg-background text-xs font-bold"
        >
          Restore File
        </button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportFile}
        className="hidden"
      />
      {status && <div className="text-[11px] font-semibold text-emerald-700">{status}</div>}
    </div>
  );
}
