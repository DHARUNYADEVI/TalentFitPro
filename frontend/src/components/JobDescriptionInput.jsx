/**
 * Props:
 *  - value: the pasted job description text
 *  - onChange(text): called on every edit
 */
export default function JobDescriptionInput({ value, onChange }) {
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <div>
      <label htmlFor="jd-input" className="mb-2 block text-sm font-semibold text-ink">
        Job description
      </label>
      <textarea
        id="jd-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={10}
        placeholder="Paste the full job posting, including the skills and requirements sections."
        className="block w-full resize-y rounded-lg border border-rule bg-sheet px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-soft/70 focus:border-navy"
      />
      <p className="mt-1.5 text-xs text-ink-soft">
        {words === 0 ? "Longer postings give a more accurate match." : `${words} words`}
      </p>
    </div>
  );
}