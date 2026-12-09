import { useState } from "react";

const ALLOWED = [".pdf", ".docx", ".txt"];
const MAX_MB = 10;

function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Props:
 *  - file: the selected File (or null)
 *  - onFile(file | null): called when the selection changes
 */
export default function ResumeDropzone({ file, onFile }) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  function accept(files) {
    const picked = files && files[0];
    if (!picked) return;

    const ext = picked.name.slice(picked.name.lastIndexOf(".")).toLowerCase();
    if (!ALLOWED.includes(ext)) {
      setError("That file type isn't supported. Upload a PDF, DOCX, or TXT file.");
      return;
    }
    if (picked.size > MAX_MB * 1024 * 1024) {
      setError(`That file is larger than ${MAX_MB} MB. Upload a smaller copy.`);
      return;
    }
    setError("");
    onFile(picked);
  }

  if (file) {
    return (
      <div>
        <p className="mb-2 text-sm font-semibold text-ink">Resume</p>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-rule bg-sheet px-4 py-3">
          <div className="min-w-0">
            <p className="m-0 truncate text-sm font-medium text-ink">{file.name}</p>
            <p className="m-0 text-xs text-ink-soft">{formatSize(file.size)}</p>
          </div>
          <button
            type="button"
            onClick={() => onFile(null)}
            className="shrink-0 cursor-pointer rounded-md border border-rule bg-sheet px-3 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:border-pen hover:text-pen"
          >
            Remove
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-ink">Resume</p>
      <label
        htmlFor="resume-input"
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          accept(e.dataTransfer.files);
        }}
        className={[
          "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors focus-within:outline-3 focus-within:outline-navy",
          dragging ? "border-navy bg-navy/5" : "border-rule bg-sheet hover:border-navy",
        ].join(" ")}
      >
        <span className="text-sm font-semibold text-ink">
          Drop your resume here, or <span className="text-navy underline">browse</span>
        </span>
        <span className="text-xs text-ink-soft">PDF, DOCX, or TXT, up to {MAX_MB} MB</span>
        <input
          id="resume-input"
          type="file"
          accept={ALLOWED.join(",")}
          className="sr-only"
          onChange={(e) => accept(e.target.files)}
        />
      </label>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-pen">
          {error}
        </p>
      )}
    </div>
  );
}