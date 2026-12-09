import { useState } from "react";

function ResumeUploadForm({ onResumeSelected }) {
  const [fileName, setFileName] = useState("");

  function handleChange(e) {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name);
      onResumeSelected(file);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">
        Upload Resume (PDF/DOCX)
      </label>
      <input
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={handleChange}
        className="block w-full text-sm text-slate-200"
      />
      {fileName && (
        <p className="text-xs text-slate-400">Selected: {fileName}</p>
      )}
    </div>
  );
}

export default ResumeUploadForm;