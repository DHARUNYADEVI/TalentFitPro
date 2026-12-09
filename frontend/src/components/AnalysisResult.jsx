import { Link } from "react-router-dom";
import ScoreRing from "./ScoreRing";

function verdictFor(score, gapCount) {
  if (score >= 75) return "Strong match. Polish it and apply.";
  if (score >= 50) {
    return gapCount === 1
      ? "Decent base. Close this one gap before you apply."
      : `Decent base. Close these ${gapCount} gaps before you apply.`;
  }
  return "Big gaps. Start with the circled skills.";
}

/**
 * Props:
 *  - result: response from POST /analyze. Field names are read defensively,
 *    so both snake_case (match_score) and camelCase (matchScore) work.
 *  - practicePath: route of the mock interview page (default "/mock-interview")
 */
export default function AnalysisResult({ result, practicePath = "/mock-interview" }) {
  const score = Math.round(result.match_score ?? result.matchScore ?? result.score ?? 0);
  const matched = result.matched_keywords ?? result.matchedKeywords ?? [];
  const missing = result.missing_keywords ?? result.missingKeywords ?? [];
  const questions = result.questions ?? result.sample_questions ?? [];

  return (
    <article
      aria-labelledby="result-heading"
      className="rounded-lg border border-rule bg-sheet p-6 sm:p-8"
    >
      <h2 id="result-heading" className="sr-only">
        Analysis result
      </h2>

      <div className="flex flex-col items-center gap-5 border-b border-rule pb-7 sm:flex-row sm:gap-8">
        <ScoreRing score={score} />
        <p className="m-0 max-w-xs text-center font-hand text-3xl leading-tight text-pen sm:text-left">
          {verdictFor(score, missing.length)}
        </p>
      </div>

      {matched.length > 0 && (
        <section className="border-b border-rule py-6" aria-labelledby="matched-heading">
          <h3 id="matched-heading" className="m-0 font-display text-lg font-semibold">
            Already on your resume
          </h3>
          <p className="mt-1 mb-3 text-sm text-ink-soft">
            These skills from the posting appear in your resume.
          </p>
          <ul className="m-0 flex list-none flex-wrap gap-x-3 gap-y-2 p-0 text-sm font-medium">
            {matched.map((kw) => (
              <li key={kw}>
                <span className="marker">{kw}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="border-b border-rule py-6" aria-labelledby="missing-heading">
        <h3 id="missing-heading" className="m-0 font-display text-lg font-semibold">
          Missing from your resume
        </h3>
        {missing.length > 0 ? (
          <>
            <p className="mt-1 mb-4 text-sm text-ink-soft">
              The posting asks for these. Add them if you have the experience, or learn them
              before the interview.
            </p>
            <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-3 p-0 text-sm">
              {missing.map((kw) => (
                <li key={kw} className="contents">
                  <span className="pen-circle">{kw}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-1 mb-0 text-sm text-ink-soft">
            Nothing missing. Your resume covers every skill we found in the posting.
          </p>
        )}
      </section>

      <section className="pt-6" aria-labelledby="questions-heading">
        <h3 id="questions-heading" className="m-0 font-display text-lg font-semibold">
          Questions to practice
        </h3>
        {questions.length > 0 ? (
          <>
            <ul className="mt-3 mb-6 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink">
              {questions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
            <Link
              to={practicePath}
              state={{ questions }}
              className="inline-block rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white no-underline transition-colors hover:bg-navy-deep"
            >
              Practice these questions
            </Link>
          </>
        ) : (
          <p className="mt-1 mb-0 text-sm text-ink-soft">
            No questions were generated for this posting. Try pasting a longer job description.
          </p>
        )}
      </section>
    </article>
  );
}