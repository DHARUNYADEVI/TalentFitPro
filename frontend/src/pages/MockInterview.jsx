import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getInterviewSet, evaluateAnswer } from "../services/api";
import useSpeech from "../hooks/useSpeech";
import { speechStats } from "../utils/speechStats";
import { saveSession } from "../utils/storage";
import { downloadReport } from "../utils/report";
import { pickNext, updateMastery, TOTAL_QUESTIONS, LEVEL_NAME } from "../utils/adaptive";
import { starCheck } from "../utils/star";
import InterviewLobby from "../components/InterviewLobby";

const CARD = "bg-white border border-slate-200 rounded-2xl shadow-sm";

function MasteryBars({ mastery }) {
  const rows = Object.entries(mastery).sort((a, b) => a[1] - b[1]);
  if (!rows.length) return null;
  return (
    <div className="space-y-2">
      {rows.map(([skill, m]) => (
        <div key={skill}>
          <div className="flex justify-between text-xs text-slate-700">
            <span>{skill}</span>
            <span>{Math.round(m * 100)}%</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full">
            <div className="h-2 bg-indigo-500 rounded-full" style={{ width: `${m * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function ScoreCard({ feedback }) {
  const color = feedback.score >= 8 ? "#16a34a" : feedback.score >= 5 ? "#d97706" : "#dc2626";
  const metrics = [
    ["Correctness", feedback.correctness],
    ["Depth", feedback.depth],
    ["Clarity", feedback.clarity],
  ];
  return (
    <div className="flex items-center gap-5">
      <div
        className="w-20 h-20 shrink-0 rounded-full flex flex-col items-center justify-center text-white"
        style={{ background: color }}
      >
        <span className="text-2xl font-bold leading-none">{feedback.score}</span>
        <span className="text-[10px] opacity-90">out of 10</span>
      </div>
      <div className="flex-1 space-y-1.5">
        {metrics.map(([label, v]) => (
          <div key={label} className="flex items-center gap-2 text-xs text-slate-700">
            <span className="w-20">{label}</span>
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full">
              <div className="h-1.5 rounded-full" style={{ width: `${(v ?? 0) * 10}%`, background: color }} />
            </div>
            <span className="w-6 text-right">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StarPanel({ answer }) {
  const checks = starCheck(answer);
  return (
    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 space-y-2">
      <p className="text-xs font-semibold text-slate-900">STAR structure check</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {checks.map((s) => (
          <div
            key={s.key}
            className={`rounded-lg p-2 text-xs border ${
              s.found
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            <p className="font-semibold">
              {s.label}: {s.found ? "found" : "missing"}
            </p>
            {!s.found && <p className="mt-0.5">{s.hint}</p>}
          </div>
        ))}
      </div>
      <p className="text-[11px] text-slate-500">Keyword-based check, so treat it as a guide.</p>
    </div>
  );
}

export default function MockInterview() {
  let ctx = null;
  try {
    ctx = JSON.parse(localStorage.getItem("ib_context") || "null");
  } catch {
    ctx = null;
  }

  const [round, setRound] = useState("Technical");
  const [companyStyle, setCompanyStyle] = useState("General");
  const [pool, setPool] = useState([]);
  const [asked, setAsked] = useState([]);
  const [cur, setCur] = useState(null);
  const [mastery, setMastery] = useState({});
  const [reason, setReason] = useState("");
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const savedRef = useRef(false);

  const speech = useSpeech((text) => setAnswer((a) => (a ? `${a} ${text}` : text)));

  if (!ctx) {
    return (
      <section className="max-w-3xl mx-auto px-6 py-10 space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">Mock Interview</h1>
        <p className="text-slate-600">
          Run a resume analysis first so the interviewer can ask about your skill gaps and projects.
        </p>
        <Link to="/analyze" className="inline-block px-4 py-2 rounded-md bg-indigo-500 text-white font-semibold">
          Go to Resume Analysis
        </Link>
      </section>
    );
  }

  const question = cur !== null ? pool[cur] : null;
  const total = Math.min(TOTAL_QUESTIONS, pool.length);
  const start = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getInterviewSet({
        resume: ctx.resume,
        missing: ctx.missing,
        round,
        style: companyStyle,
      });
      if (!data.questions?.length) throw new Error("No questions were returned.");
      const first = pickNext(data.questions, [], null, {});
      setPool(data.questions);
      setOffline(data.offline ? data.reason || "busy" : null);
      setAsked([first.index]);
      setCur(first.index);
      setReason(first.reason);
      setAnswer(""); setFeedback(null); setStats(null); setMastery({}); setHistory([]);
      setDone(false);
      savedRef.current = false;
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };
  const reset = () => {
    speech.reset();
    savedRef.current = false;
    setPool([]); setAsked([]); setCur(null); setMastery({}); setReason("");
    setAnswer(""); setFeedback(null); setStats(null); setHistory([]);
    setDone(false); setError(""); setOffline(null);
  };


  const submit = async () => {
    setLoading(true);
    setError("");
    try {
      const fb = await evaluateAnswer({
        question: question.question,
        answer,
        skill: question.skill,
        level: question.level,
      });
      const st = speechStats(answer, speech.seconds);
      setFeedback(fb);
      setStats(st);
      setMastery((m) => updateMastery(m, question.skill, fb.score));
      setHistory((h) => [
        ...h,
        {
          question: question.question,
          skill: question.skill,
          level: question.level,
          score: fb.score,
          clarity: fb.clarity,
          depth: fb.depth,
          feedback: fb.feedback,
          offline: !!fb.offline,
          wpm: st.wpm,
          fillers: st.totalFillers,
        },
      ]);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  const finish = () => {
    speech.reset();
    if (history.length && !savedRef.current) {
      const a = history.reduce((s, h) => s + h.score, 0) / history.length;
      saveSession({ round, avg: Number(a.toFixed(2)), items: history, mastery });
      savedRef.current = true;
    }
    setDone(true);
  };

  const next = () => {
    if (asked.length >= total) {
      finish();
      return;
    }
    const pick = pickNext(pool, asked, history[history.length - 1], mastery);
    if (!pick) {
      finish();
      return;
    }
    speech.reset();
    setAsked([...asked, pick.index]);
    setCur(pick.index);
    setReason(pick.reason);
    setAnswer("");
    setFeedback(null);
    setStats(null);
  };

  const avg = history.length
    ? (history.reduce((s, h) => s + h.score, 0) / history.length).toFixed(1)
    : "-";

  const paceTip = (wpm) => (wpm < 100 ? "a bit slow" : wpm > 170 ? "a bit fast" : "good pace");

  // Before an interview starts: the lobby
  if (!pool.length && !done) {
    return (
      <section className="max-w-5xl mx-auto px-6 py-10">
        <InterviewLobby
          round={round}
          onRound={(r) => {
            setRound(r);
            setError("");
          }}
          style={companyStyle}
          onStyle={setCompanyStyle}
          onStart={start}
          loading={loading}
          error={error}
          missing={ctx.missing || []}
        />
      </section>
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-6 py-10 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-slate-900">{round} interview</h1>
        {companyStyle !== "General" && (
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-medium">
            {companyStyle}
          </span>
        )}
        <span className="ml-auto text-sm text-slate-600">
          Answered {history.length} of {total} | Average {avg}/10
        </span>
      </div>

      <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${total ? (history.length / total) * 100 : 0}%`,
            background: "linear-gradient(90deg,#4f46e5,#9333ea)",
          }}
        />
      </div>

      {offline && (
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2">
          {offline === "quota"
            ? "The AI daily quota is used up, so built-in questions are being used for this round."
            : "The AI is busy, so built-in questions are being used for this round."}
        </p>
      )}

      {done && (
        <div className={`${CARD} p-6 space-y-4`}>
          <h2 className="text-xl font-bold text-slate-900">Interview complete</h2>
          <p className="text-slate-700">
            You answered {history.length} questions with an average score of <b>{avg}/10</b>.
          </p>

          <div>
            <h3 className="font-semibold text-sm text-slate-900 mb-2">Skill mastery</h3>
            <MasteryBars mastery={mastery} />
          </div>

          <ul className="space-y-2 text-sm text-slate-800">
            {history.map((h, i) => (
              <li key={i} className="border-b border-slate-100 pb-2">
                <b>{h.score}/10</b>{" "}
                <span className="text-xs text-slate-500">[{h.skill}, {LEVEL_NAME[h.level]}]</span> {h.question}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2">
            <button onClick={downloadReport} className="px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-semibold">
              Download PDF report
            </button>
            <Link to="/dashboard" className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold">
              View dashboard
            </Link>
            <button onClick={reset} className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold">
              Try another round
            </button>
          </div>
        </div>
      )}

      {question && !done && (
        <div className={`${CARD} p-6 space-y-4`}>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Question {asked.length} of {total}</span>
            <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">{question.skill}</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{LEVEL_NAME[question.level]}</span>
          </div>
          {reason && <p className="text-xs text-indigo-700">Adaptive interviewer: {reason}</p>}

          <p className="text-xl font-semibold leading-snug text-slate-900">{question.question}</p>

          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={6}
            disabled={!!feedback}
            className="w-full border border-slate-300 rounded-xl p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Type your answer, or press the mic and speak..."
          />

          {!feedback && (
            <div className="flex flex-wrap items-center gap-3">
              {speech.supported ? (
                <button
                  onClick={speech.listening ? speech.stop : speech.start}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold ${
                    speech.listening ? "bg-red-500 text-white" : "bg-slate-200 text-slate-800 hover:bg-slate-300"
                  }`}
                >
                  {speech.listening ? `Stop (${speech.seconds}s)` : "Speak answer"}
                </button>
              ) : (
                <span className="text-xs text-slate-500">Voice input needs Chrome or Edge.</span>
              )}
              {speech.listening && <span className="text-xs text-red-600">Listening...</span>}
              {speech.error && <span className="text-xs text-red-600">{speech.error}</span>}
            </div>
          )}

          {!feedback ? (
            <button
              disabled={loading || speech.listening || !answer.trim()}
              onClick={submit}
              className="px-5 py-2.5 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-semibold disabled:opacity-50"
            >
              {loading ? "Evaluating..." : speech.listening ? "Stop the mic to submit" : "Submit answer"}
            </button>
          ) : (
            <div className="space-y-4 text-sm text-slate-800">
              <ScoreCard feedback={feedback} />

              {feedback.offline && (
                <p className="text-xs text-amber-700">Basic length-based score (AI was unavailable).</p>
              )}

              <p>{feedback.feedback}</p>

              <p className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
                <b>A stronger answer:</b> {feedback.better_answer}
              </p>

              {round === "HR" && <StarPanel answer={answer} />}

              {stats && (
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs text-slate-700 space-y-1">
                  <p>
                    <b>Words:</b> {stats.words}
                    {stats.wpm ? ` | Pace: ${stats.wpm} words/min (${paceTip(stats.wpm)})` : ""}
                  </p>
                  <p>
                    <b>Filler words:</b> {stats.totalFillers}
                    {stats.totalFillers
                      ? ` (${Object.entries(stats.fillers).map(([w, c]) => `${w} x${c}`).join(", ")})`
                      : ""}
                  </p>
                </div>
              )}

              <div>
                <h3 className="font-semibold text-xs text-slate-900 mb-2">Skill mastery so far</h3>
                <MasteryBars mastery={mastery} />
              </div>

              <div className="flex flex-wrap gap-2">
                <button onClick={next} className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold">
                  {asked.length >= total ? "Finish" : "Next question"}
                </button>
                <button onClick={finish} className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold">
                  Finish now
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-red-600 text-sm">{error}</p>}
    </section>
  );
}