import { loadSessions } from "../utils/storage";
import { Link } from "react-router-dom";

const STYLES = ["General", "Service company", "Product company", "Core IT / R&D"];
const Icon = ({ children }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const ROUNDS = [
  {
    id: "Technical",
    tag: "Fundamentals and your skill gaps",
    text: "Core concepts, plus the skills this job wants that your resume is missing.",
    icon: (
      <Icon>
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </Icon>
    ),
  },
  {
    id: "Project",
    tag: "Defend your own work",
    text: "Follow-up questions on design choices, trade-offs and testing in your projects.",
    icon: (
      <Icon>
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      </Icon>
    ),
  },
  {
    id: "HR",
    tag: "Behavioural",
    text: "Teamwork, conflict, leadership and growth, answered in a clear structure.",
    icon: (
      <Icon>
        <path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M21 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </Icon>
    ),
  },
];

const STEPS = [
  { n: "1", title: "Answer", text: "Type it, or press the mic and speak." },
  { n: "2", title: "Get scored", text: "Correctness, depth and clarity, with a stronger sample answer." },
  { n: "3", title: "It adapts", text: "Strong answers get harder questions. Weak spots get more practice." },
];

export default function InterviewLobby({ round, onRound, style, onStyle, onStart, loading, error, missing = [] }) {
  const sessions = loadSessions();
  const last = sessions[sessions.length - 1];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div
        className="rounded-3xl p-8 md:p-10 text-white shadow-sm"
        style={{ background: "linear-gradient(135deg,#4f46e5 0%,#7c3aed 55%,#9333ea 100%)" }}
      >
        <p className="text-xs uppercase tracking-widest text-indigo-200 font-semibold">Mock interview</p>
        <h1 className="text-3xl md:text-4xl font-bold mt-2 leading-tight">
          Practise the interview this job will actually give you
        </h1>
        <p className="mt-3 text-indigo-100 max-w-2xl">
          Six adaptive questions built from your skill gaps and your own projects. Get scored on every
          answer and watch the difficulty adjust to you.
        </p>
        <button
          onClick={onStart}
          disabled={loading}
          className="mt-6 px-6 py-3 rounded-xl bg-white text-indigo-700 font-semibold shadow hover:bg-indigo-50 disabled:opacity-60 transition"
        >
          {loading ? "Preparing your questions..." : `Start ${round} round`}
        </button>
        {error && <p className="mt-3 text-sm text-red-100">{error}</p>}
      </div>

      {/* Round picker */}
      <div>
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Choose a round</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {ROUNDS.map((r) => {
            const selected = round === r.id;
            return (
              <button
                key={r.id}
                onClick={() => onRound(r.id)}
                aria-pressed={selected}
                className={`text-left rounded-2xl border p-5 transition bg-white ${
                  selected
                    ? "border-indigo-500 ring-2 ring-indigo-500 shadow-sm"
                    : "border-slate-200 hover:border-slate-300 hover:shadow-sm"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    selected ? "bg-indigo-500 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {r.icon}
                </div>
                <p className="mt-3 font-semibold text-slate-900">{r.id}</p>
                <p className="text-xs font-medium text-indigo-700">{r.tag}</p>
                <p className="mt-2 text-sm text-slate-600">{r.text}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Company style */}
<div>
  <h2 className="text-sm font-semibold text-slate-900 mb-3">Company style</h2>
  <div className="flex flex-wrap gap-2">
    {STYLES.map((s) => (
      <button
        key={s}
        onClick={() => onStyle(s)}
        aria-pressed={style === s}
        className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
          style === s
            ? "bg-indigo-500 text-white border-indigo-500"
            : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
        }`}
      >
        {s}
      </button>
    ))}
  </div>
  <p className="text-xs text-slate-500 mt-2">
    Changes the mix of questions: fundamentals and aptitude-style reasoning for service companies, data
    structures and system design for product companies, domain depth for core IT.
  </p>
</div>

      {/* Focus areas + last session */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Your focus areas</h2>
          {missing.length ? (
            <>
              <p className="text-sm text-slate-600 mt-1">Skills this job wants that your resume lacks:</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {missing.slice(0, 8).map((s) => (
                  <span key={s} className="px-2.5 py-1 text-xs rounded-full bg-red-50 text-red-700 border border-red-100">
                    {s}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-600 mt-1">
              No skill gaps found, so questions will focus on fundamentals and your projects.
            </p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Your last session</h2>
          {last ? (
            <>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {Number(last.avg).toFixed(1)}
                <span className="text-base font-medium text-slate-500">/10</span>
              </p>
              <p className="text-sm text-slate-600">
                {last.round} round on {new Date(last.date).toLocaleDateString()}
              </p>
              <Link to="/dashboard" className="inline-block mt-2 text-sm font-semibold text-indigo-700 hover:underline">
                See your progress
              </Link>
            </>
          ) : (
            <p className="text-sm text-slate-600 mt-1">No sessions yet. Your first one is a great baseline.</p>
          )}
        </div>
      </div>

      {/* How it works */}
      <div className="grid sm:grid-cols-3 gap-4">
        {STEPS.map((s) => (
          <div key={s.n} className="flex gap-3">
            <div className="shrink-0 w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center">
              {s.n}
            </div>
            <div>
              <p className="font-semibold text-slate-900 text-sm">{s.title}</p>
              <p className="text-sm text-slate-600">{s.text}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-500">
        Voice answers work in Chrome and Edge. Your resume text is sent to the AI with personal details removed.
      </p>
    </div>
  );
}