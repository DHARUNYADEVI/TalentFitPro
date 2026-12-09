function JobDescriptionForm({ jdText, onChange }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">Job Description</label>
      <textarea
        rows={8}
        value={jdText}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the job description here..."
        className="w-full rounded-md bg-slate-900 border border-slate-700 p-2 text-sm text-slate-100"
      />
    </div>
  );
}

export default JobDescriptionForm;