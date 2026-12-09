import { useState } from "react";
import { Link } from "react-router-dom";
import { loadSessions, clearSessions, loadAnalysis } from "../utils/storage";
import { downloadReport } from "../utils/report";

const ROUNDS = ["Technical", "Project", "HR"];
const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);

function TrendChart({ points }) {
  if (points.length < 2) {
    return <p className="text-sm text-slate-500">Complete at least 2 interviews to see your trend.</p>;
  }
  const W = 600, H = 220, P = 36;
  const x = (i) => P + (i * (W - 2 * P)) / (points.length - 1);
  const y = (v) => H - P - (v / 10) * (H - 2 * P);
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.avg)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Average score per interview session">
      {[0, 5, 10].map((v) => (
        <g key={v}>
          <line x1={P} x2={W - P} y1={y(v)} y2={y(v)} stroke="#e2e8f0" />
          <text x={P - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#64748b">{v}</text>
        </g>
      ))}
      <path d={path} fill="none" stroke="#4f46e5" strokeWidth="2.5" />
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.avg)} r="4.5" fill="#4f46e5">
          <title>{`Session ${i + 1}: ${Number(p.avg).toFixed(1)}/10`}</title>
        </circle>
      ))}
      <text x={P} y={H - 8} fontSize="11" fill="#64748b">Session 1</text>
      <text x={W - P} y={H - 8} textAnchor="end" fontSize="11" fill="#64748b">Session {points.length}</text>
    </svg>
  );
}

function Card({ label, value }) {
  return (
    <div className="bg-white border rounded-xl p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const [sessions, setSessions] = useState(loadSessions);
  const analysis = loadAnalysis();

  const items = sessions.flatMap((s) => s.items.map((i) => ({ ...i, round: s.round })));
  const overall = avg(items.map((i) => i.score));
  const change = sessions.length >= 2 ? sessions[sessions.length - 1].avg - sessions[0].avg : null;
  const weakest = [...items].sort((a, b) => a.score - b.score).filter((i) => i.score < 7).slice(0, 5);
  const voice = items.filter((i) => i.wpm);
  const basic = items.filter((i) => i.offline).length;
  const bySkill = {};
items.forEach((i) => {
  if (i.skill) (bySkill[i.skill] = bySkill[i.skill] || []).push(i.score);
});
const skillRows = Object.entries(bySkill)
  .map(([s, v]) => [s, avg(v), v.length])
  .sort((a, b) => a[1] - b[1]);

  const clearAll = () => {
    if (window.confirm("Delete all saved interview history?")) {
      clearSessions();
      setSessions([]);
    }
  };

  if (!sessions.length) {
    return (
      <section className="max-w-3xl mx-auto px-6 py-10 space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">Progress Dashboard</h1>
        <p className="text-slate-600">No interviews yet. Finish a mock interview and your progress will appear here.</p>
        <Link to="/mock-interview" className="inline-block px-4 py-2 rounded-md bg-indigo-500 text-white font-semibold">
          Start a mock interview
        </Link>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold text-slate-900">Progress Dashboard</h1>
        <div className="ml-auto flex gap-2">
          <button onClick={downloadReport} className="px-4 py-2 rounded-md bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold">
            Download PDF report
          </button>
          <button onClick={clearAll} className="px-4 py-2 rounded-md bg-slate-200 text-slate-800 text-sm font-semibold">
            Clear history
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card label="Sessions" value={sessions.length} />
        <Card label="Answers" value={items.length} />
        <Card label="Average score" value={`${overall.toFixed(1)}/10`} />
        <Card label="Change since first" value={change === null ? "-" : `${change >= 0 ? "+" : ""}${change.toFixed(1)}`} />
      </div>

      {basic > 0 && (
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
          {basic} answer(s) used a basic length-based score because the AI service was unavailable.
        </p>
      )}

      <div className="bg-white border rounded-xl p-5 space-y-3">
        <h2 className="font-semibold text-slate-900">Score trend (average per session)</h2>
        <TrendChart points={sessions} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border rounded-xl p-5 space-y-3">
          <h2 className="font-semibold text-slate-900">Average by round</h2>
          {ROUNDS.map((r) => {
            const v = avg(items.filter((i) => i.round === r).map((i) => i.score));
            const has = items.some((i) => i.round === r);
            return (
              <div key={r}>
                <div className="flex justify-between text-sm text-slate-700">
                  <span>{r}</span>
                  <span>{has ? `${v.toFixed(1)}/10` : "not tried"}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded">
                  <div className="h-2 bg-indigo-500 rounded" style={{ width: `${has ? v * 10 : 0}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        {skillRows.length > 0 && (
  <div className="bg-white border rounded-xl p-5 space-y-3">
    <h2 className="font-semibold text-slate-900">Skill mastery (weakest first)</h2>
    {skillRows.map(([skill, v, n]) => (
      <div key={skill}>
        <div className="flex justify-between text-sm text-slate-700">
          <span>{skill} <span className="text-xs text-slate-500">({n} answers)</span></span>
          <span>{v.toFixed(1)}/10</span>
        </div>
        <div className="h-2 bg-slate-100 rounded">
          <div className="h-2 bg-indigo-500 rounded" style={{ width: `${v * 10}%` }} />
        </div>
      </div>
    ))}
  </div>
)}

        <div className="bg-white border rounded-xl p-5 space-y-3">
          <h2 className="font-semibold text-slate-900">Weakest answers to revisit</h2>
          {weakest.length ? (
            <ul className="space-y-2 text-sm text-slate-700">
              {weakest.map((w, i) => (
                <li key={i}>
                  <b>{w.score}/10</b> <span className="text-slate-500">[{w.round}]</span> {w.question}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No answers below 7/10. Nice work.</p>
          )}
        </div>
      </div>

      {analysis?.missing?.length > 0 && (
        <div className="bg-white border rounded-xl p-5 space-y-3">
          <h2 className="font-semibold text-slate-900">Skills to learn (from your latest resume analysis)</h2>
          <div className="flex flex-wrap gap-2">
            {analysis.missing.map((s) => (
              <span key={s} className="px-2 py-1 text-xs rounded bg-red-100 text-red-800">{s}</span>
            ))}
          </div>
        </div>
      )}

      {voice.length > 0 && (
        <div className="bg-white border rounded-xl p-5 space-y-2">
          <h2 className="font-semibold text-slate-900">Speaking</h2>
          <p className="text-sm text-slate-700">
            Average pace: <b>{Math.round(avg(voice.map((i) => i.wpm)))} words/min</b> (a common target is 110 to 160).
            Filler words per answer: <b>{avg(voice.map((i) => i.fillers || 0)).toFixed(1)}</b>.
          </p>
          <p className="text-xs text-slate-500">
            Speech recognition often drops "um" and "uh", so filler counts are approximate.
          </p>
        </div>
      )}

      <div className="bg-white border rounded-xl p-5">
        <h2 className="font-semibold text-slate-900 mb-3">History</h2>
        <table className="w-full text-sm">
          <thead className="text-left text-slate-500">
            <tr><th className="py-1">Date</th><th>Round</th><th>Answers</th><th>Average</th></tr>
          </thead>
          <tbody>
            {[...sessions].reverse().map((s) => (
              <tr key={s.id} className="border-t text-slate-800">
                <td className="py-2">{new Date(s.date).toLocaleDateString()}</td>
                <td>{s.round}</td>
                <td>{s.items.length}</td>
                <td>{Number(s.avg).toFixed(1)}/10</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}