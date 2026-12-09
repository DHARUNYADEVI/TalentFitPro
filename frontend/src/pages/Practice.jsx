import { useCallback, useEffect, useState } from "react";
import { QUESTIONS, TEST_SIZE, SECONDS_PER_QUESTION } from "../data/questionBank";
import { loadPractice, savePractice } from "../utils/storage";

const CARD = "bg-white border border-slate-200 rounded-2xl shadow-sm";

const CATEGORIES = [
  { id: "Aptitude", text: "Quantitative, logical reasoning and verbal ability.", pick: (q) => q.cat !== "Technical" },
  { id: "Technical", text: "Data structures, databases, networks, Python, Git and ML basics.", pick: (q) => q.cat === "Technical" },
  { id: "Mixed", text: "A bit of everything, like a real placement test.", pick: () => true },
];

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const fmt = (s) => `${Math.floor(Math.max(s, 0) / 60)}:${String(Math.max(s, 0) % 60).padStart(2, "0")}`;

export default function Practice() {
  const [mode, setMode] = useState("menu");
  const [category, setCategory] = useState("Aptitude");
  const [qs, setQs] = useState([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [left, setLeft] = useState(0);
  const [attempts, setAttempts] = useState(() => {
  const data = loadPractice();
  return Array.isArray(data) ? data : [];
});

  const start = (cat) => {
    const def = CATEGORIES.find((c) => c.id === cat);
    const chosen = shuffle(QUESTIONS.filter(def.pick)).slice(0, TEST_SIZE);
    setCategory(cat);
    setQs(chosen);
    setAnswers(Array(chosen.length).fill(null));
    setIdx(0);
    setLeft(chosen.length * SECONDS_PER_QUESTION);
    setMode("test");
  };

  const finish = useCallback(() => {
  if (mode !== "test") return;

  const correct = qs.filter((q, i) => answers[i] === q.answer).length;

  savePractice({
    category,
    correct,
    total: qs.length,
    seconds: qs.length * SECONDS_PER_QUESTION - Math.max(left, 0),
  });

  const data = loadPractice();
  setAttempts(Array.isArray(data) ? data : []);
  setMode("result");
}, [mode, qs, answers, category, left]);

  useEffect(() => {
    if (mode !== "test") return;
    const id = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [mode]);

useEffect(() => {
  if (mode !== "test" || left > 0) return;

  const timeout = setTimeout(() => {
    finish();
  }, 0);

  return () => clearTimeout(timeout);
}, [left, mode, finish]);

  const choose = (opt) => setAnswers((a) => a.map((v, i) => (i === idx ? opt : v)));

  // ---------- Menu ----------
  if (mode === "menu") {
    const best = attempts.length ? Math.max(...attempts.map((a) => Math.round((a.correct / a.total) * 100))) : null;
    return (
      <section className="max-w-4xl mx-auto px-6 py-10 space-y-8">
        <div
          className="rounded-3xl p-8 text-white shadow-sm"
          style={{ background: "linear-gradient(135deg,#4f46e5 0%,#7c3aed 55%,#9333ea 100%)" }}
        >
          <p className="text-xs uppercase tracking-widest text-indigo-200 font-semibold">Practice round</p>
          <h1 className="text-3xl font-bold mt-2">Aptitude and technical practice</h1>
          <p className="mt-3 text-indigo-100 max-w-2xl">
            {TEST_SIZE} questions, {SECONDS_PER_QUESTION} seconds each, with explanations for anything you miss.
            No AI needed, so it always works.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => start(c.id)}
              className={`${CARD} text-left p-5 hover:border-indigo-400 hover:shadow transition`}
            >
              <p className="font-semibold text-slate-900">{c.id}</p>
              <p className="text-sm text-slate-600 mt-1">{c.text}</p>
              <p className="text-sm font-semibold text-indigo-700 mt-3">Start test</p>
            </button>
          ))}
        </div>

        <div className={`${CARD} p-5`}>
          <div className="flex items-baseline gap-3">
            <h2 className="font-semibold text-slate-900">Recent attempts</h2>
            {best !== null && <span className="text-xs text-slate-500">Best: {best}%</span>}
          </div>
          {attempts.length ? (
            <table className="w-full text-sm mt-3">
              <thead className="text-left text-slate-500">
                <tr><th className="py-1">Date</th><th>Test</th><th>Score</th><th>Time</th></tr>
              </thead>
              <tbody>
                {(Array.isArray(attempts) ? [...attempts] : [])
  .reverse()
  .slice(0, 6)
  .map((a) => (
                  <tr key={a.id} className="border-t border-slate-100 text-slate-800">
                    <td className="py-2">{new Date(a.date).toLocaleDateString()}</td>
                    <td>{a.category}</td>
                    <td>{a.correct}/{a.total} ({Math.round((a.correct / a.total) * 100)}%)</td>
                    <td>{fmt(a.seconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-slate-600 mt-2">No attempts yet. Pick a test above to begin.</p>
          )}
        </div>
      </section>
    );
  }

  // ---------- Result ----------
  if (mode === "result") {
    const correct = qs.filter((q, i) => answers[i] === q.answer).length;
    const pct = Math.round((correct / qs.length) * 100);
    const color = pct >= 70 ? "#16a34a" : pct >= 40 ? "#d97706" : "#dc2626";

    const byCat = {};
    qs.forEach((q, i) => {
      byCat[q.cat] = byCat[q.cat] || { right: 0, total: 0 };
      byCat[q.cat].total += 1;
      if (answers[i] === q.answer) byCat[q.cat].right += 1;
    });

    const missed = qs.map((q, i) => ({ q, i })).filter(({ q, i }) => answers[i] !== q.answer);

    return (
      <section className="max-w-3xl mx-auto px-6 py-10 space-y-5">
        <div className={`${CARD} p-6 flex items-center gap-6`}>
          <div
            className="w-24 h-24 shrink-0 rounded-full flex flex-col items-center justify-center text-white"
            style={{ background: color }}
          >
            <span className="text-3xl font-bold leading-none">{pct}%</span>
            <span className="text-[11px] opacity-90">{correct}/{qs.length}</span>
          </div>
          <div className="flex-1 space-y-2">
            <h1 className="text-xl font-bold text-slate-900">{category} test complete</h1>
            {Object.entries(byCat).map(([c, v]) => (
              <div key={c}>
                <div className="flex justify-between text-xs text-slate-700">
                  <span>{c}</span>
                  <span>{v.right}/{v.total}</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full">
                  <div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${(v.right / v.total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {missed.length > 0 && (
          <div className={`${CARD} p-6 space-y-4`}>
            <h2 className="font-semibold text-slate-900">Review what you missed</h2>
            {missed.map(({ q, i }) => (
              <div key={q.id} className="border-b border-slate-100 pb-4 last:border-0 text-sm text-slate-800 space-y-1">
                <p className="font-semibold">{q.q}</p>
                <p className="text-red-700">
                  Your answer: {answers[i] === null ? "Not answered" : q.options[answers[i]]}
                </p>
                <p className="text-green-700">Correct answer: {q.options[q.answer]}</p>
                <p className="text-slate-600">{q.explain}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <button onClick={() => start(category)} className="px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-semibold">
            Try again
          </button>
          <button onClick={() => setMode("menu")} className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold">
            Back to menu
          </button>
        </div>
      </section>
    );
  }

  // ---------- Test ----------
  const q = qs[idx];
  const answered = answers.filter((a) => a !== null).length;

  return (
    <section className="max-w-3xl mx-auto px-6 py-10 space-y-5">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold text-slate-900">{category} test</h1>
        <span className="ml-auto text-sm text-slate-600">{answered}/{qs.length} answered</span>
        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${left < 60 ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-800"}`}>
          {fmt(left)}
        </span>
      </div>

      <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${(answered / qs.length) * 100}%`, background: "linear-gradient(90deg,#4f46e5,#9333ea)" }}
        />
      </div>

      <div className={`${CARD} p-6 space-y-4`}>
        <p className="text-xs text-slate-500">
          Question {idx + 1} of {qs.length} | {q.cat}
        </p>
        <p className="text-lg font-semibold text-slate-900 leading-snug">{q.q}</p>
        <div className="space-y-2">
          {q.options.map((opt, i) => {
            const selected = answers[idx] === i;
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                aria-pressed={selected}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition ${
                  selected
                    ? "border-indigo-500 bg-indigo-50 text-indigo-900 ring-1 ring-indigo-500"
                    : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
                }`}
              >
                <span className="font-semibold mr-2">{String.fromCharCode(65 + i)}.</span>
                {opt}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <button
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={idx === 0}
            className="px-4 py-2 rounded-lg bg-slate-200 text-slate-800 font-semibold disabled:opacity-50"
          >
            Previous
          </button>
          {idx < qs.length - 1 ? (
            <button
              onClick={() => setIdx((i) => i + 1)}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold"
            >
              Next
            </button>
          ) : (
            <button onClick={finish} className="px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-semibold">
              Submit test
            </button>
          )}
          <button onClick={finish} className="ml-auto text-sm font-semibold text-slate-600 hover:text-slate-900">
            Submit now
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {qs.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            aria-label={`Go to question ${i + 1}`}
            className={`w-8 h-8 rounded-lg text-xs font-semibold border ${
              i === idx
                ? "border-indigo-500 bg-indigo-500 text-white"
                : answers[i] !== null
                ? "border-indigo-200 bg-indigo-50 text-indigo-800"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </section>
  );
}
