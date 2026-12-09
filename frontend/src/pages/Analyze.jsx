import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { analyzeResume } from "../services/api";
import { saveAnalysis } from "../utils/storage";
const LEVEL_STYLE = {
  strong: "bg-green-100 text-green-800",
  partial: "bg-amber-100 text-amber-800",
  gap: "bg-red-100 text-red-800",
};
const LEVEL_LABEL = { strong: "Strong match", partial: "Partial", gap: "Not found" };
const PRIVACY_LABEL = {
  emails: "email", phones: "phone number", links: "link", id_numbers: "ID number",
  personal_lines: "personal-detail line", institutions: "institution name",
  names: "name mention", pronouns: "gendered pronoun",
};
const ATS_STYLE = {
  pass: "bg-green-100 text-green-800",
  warn: "bg-amber-100 text-amber-800",
  fail: "bg-red-100 text-red-800",
};
const ATS_LABEL = { pass: "OK", warn: "Improve", fail: "Fix" };
function Bar({ label, value }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-slate-700">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-2 bg-slate-100 rounded">
        <div className="h-2 bg-indigo-500 rounded" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
export default function Analyze() {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const onDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
  };
  const submit = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await analyzeResume(file, jd);
      setResult(data);
      localStorage.setItem(
        "ib_context",
        JSON.stringify({ resume: data.resume_text, missing: data.missing })
      );
      saveAnalysis({
        score: data.score,
        matched: data.matched,
        missing: data.missing,
        method: data.method,
      });
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };
  const scoreColor =
    result && (result.score >= 70 ? "text-green-600" : result.score >= 40 ? "text-amber-600" : "text-red-600");
  const removed = result
    ? Object.entries(result.privacy || {})
        .filter(([, n]) => n > 0)
        .map(([k, n]) => `${n} ${PRIVACY_LABEL[k]}${n > 1 ? "s" : ""}`)
    : [];
  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-slate-900">Check your resume against a job</h1>
        <p className="mt-3 text-slate-600 max-w-2xl">
          Upload your resume and paste the job description. You'll get a match score, the evidence for
          each requirement, the skills you're missing, and interview practice built from those gaps.
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border rounded-xl p-6 space-y-5 self-start">
          <div>
            <label className="font-semibold text-sm">Resume</label>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop}
              onClick={() => inputRef.current.click()}
              className="mt-2 border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:bg-slate-50"
            >
              {file ? (
                <p className="font-medium">{file.name}</p>
              ) : (
                <>
                  <p className="font-medium">
                    Drop your resume here, or <span className="text-indigo-700 underline">browse</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1">PDF, DOCX, or TXT, up to 10 MB</p>
                </>
              )}
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                className="hidden"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </div>
          </div>
          <div>
            <label className="font-semibold text-sm">Job description</label>
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              rows={10}
              placeholder="Paste the full job posting, including the skills and requirements sections."
              className="mt-2 w-full border rounded-lg p-3 text-sm"
            />
          </div>
          <button
            onClick={submit}
            disabled={!file || !jd.trim() || loading}
            className="w-full py-2.5 rounded-md bg-indigo-500 hover:bg-indigo-600 text-white font-semibold disabled:opacity-50"
          >
            {loading ? "Analyzing..." : "Analyze resume"}
          </button>
          {error && <p className="text-red-600 text-sm">{error}</p>}
        </div>
        <div className="bg-white border rounded-xl p-6">
          {!result ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-600 py-16">
              <h2 className="text-lg font-semibold text-slate-900">Your review appears here</h2>
              <p className="text-sm mt-2 max-w-sm">
                Add your resume and a job description, then select Analyze resume.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="text-sm text-slate-500">Match score</p>
                <p className={`text-5xl font-bold ${scoreColor}`}>{result.score}%</p>
                <p className="text-xs text-slate-500 mt-1">
                  {result.method === "embeddings"
                    ? "Semantic matching (AI embeddings)"
                    : result.reason === "quota"
                    ? "Keyword mode: the embedding quota is used up, so word-overlap matching was used"
                    : "Keyword mode: semantic matching was unavailable, so word-overlap matching was used"}
                </p>
              </div>
              <div className="space-y-2">
                {result.breakdown?.skill_coverage != null && (
                  <Bar label="Skill coverage" value={result.breakdown.skill_coverage} />
                )}
                {result.breakdown?.semantic_fit != null && (
                  <Bar label="Semantic fit with requirements" value={result.breakdown.semantic_fit} />
                )}
                <Bar label="Keyword similarity" value={result.breakdown?.lexical_similarity ?? 0} />
              </div>
              <div>
                <p className="font-semibold text-sm mb-2">Skills you have</p>
                <div className="flex flex-wrap gap-2">
                  {result.matched.length ? (
                    result.matched.map((s) => (
                      <span key={s} className="px-2 py-1 text-xs rounded bg-green-100 text-green-800">{s}</span>
                    ))
                  ) : (
                    <span className="text-sm text-slate-500">No matching skills found</span>
                  )}
                </div>
              </div>
              <div>
                <p className="font-semibold text-sm mb-2">Skills to add</p>
                <div className="flex flex-wrap gap-2">
                  {result.missing.length ? (
                    result.missing.map((s) => (
                      <span key={s} className="px-2 py-1 text-xs rounded bg-red-100 text-red-800">{s}</span>
                    ))
                  ) : (
                    <span className="text-sm text-slate-500">Nothing missing. Nice.</span>
                  )}
                </div>
              </div>
              {result.evidence?.length > 0 && (
                <div>
                  <p className="font-semibold text-sm mb-2">Requirement evidence</p>
                  <ul className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {result.evidence.map((e, i) => (
                      <li key={i} className="border rounded-md p-3 text-sm text-slate-800 space-y-1">
                        <div className="flex items-start gap-2">
                          <span className={`shrink-0 px-2 py-0.5 text-xs rounded ${LEVEL_STYLE[e.level]}`}>
                            {LEVEL_LABEL[e.level]}
                          </span>
                          <span>{e.requirement}</span>
                        </div>
                        {e.evidence && (
                          <p className="text-xs text-slate-600 pl-1">
                            Best match in your resume ({e.similarity}%): {e.evidence}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {result.ats && (
  <div>
    <div className="flex items-baseline gap-2 mb-2">
      <p className="font-semibold text-sm">Resume format check (ATS)</p>
      <span className="text-xs text-slate-500">{result.ats.score}/100</span>
    </div>
    <ul className="space-y-1.5">
      {result.ats.checks.map((c, i) => (
        <li key={i} className="flex gap-2 text-sm text-slate-800">
          <span className={`shrink-0 mt-0.5 px-2 py-0.5 text-xs rounded ${ATS_STYLE[c.status]}`}>
            {ATS_LABEL[c.status]}
          </span>
          <span>
            <b>{c.check}:</b> {c.message}
          </span>
        </li>
      ))}
    </ul>
  </div>
)}
<div className="bg-slate-50 border rounded-md p-3 text-xs text-slate-700">
                <b>Privacy guard:</b>{" "}
                {removed.length
                  ? `removed ${removed.join(", ")} before scoring and before any text was sent to the AI.`
                  : "no personal details were detected."}
              </div>
              <Link
                to="/mock-interview"
                className="inline-block px-4 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold"
              >
                Practice these in a mock interview
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}