export const TOTAL_QUESTIONS = 6;
export const LEVEL_NAME = { 1: "Easy", 2: "Medium", 3: "Hard" };

// Exponential moving average of the score (0 to 1) per skill
export function updateMastery(mastery, skill, score) {
  const s = score / 10;
  const prev = mastery[skill];
  return { ...mastery, [skill]: prev === undefined ? s : 0.5 * prev + 0.5 * s };
}

// Chooses the next question from the pool based on the last answer
export function pickNext(pool, asked, last, mastery) {
  const candidates = pool.map((q, i) => ({ q, i })).filter(({ i }) => !asked.includes(i));
  if (!candidates.length) return null;

  if (!last) {
    const easiest = Math.min(...candidates.map((c) => c.q.level));
    const first = candidates.find((c) => c.q.level === easiest);
    return { index: first.i, reason: "Starting with an easier question to warm up." };
  }

  const { score, skill, level } = last;
  let targetLevel = level;
  let targetSkill = null;
  let verb;

  if (score >= 8) {
    targetLevel = Math.min(3, level + 1);
    verb = "Strong answer, so the difficulty goes up";
  } else if (score < 5) {
    targetLevel = Math.max(1, level - 1);
    targetSkill = skill;
    verb = `That was shaky, so we stay on "${skill}" at an easier level`;
  } else {
    verb = "Decent answer, so the difficulty stays the same";
  }

  if (!targetSkill) {
    // Move to the weakest skill that still has unasked questions
    const skills = [...new Set(candidates.map((c) => c.q.skill))];
    skills.sort((a, b) => (mastery[a] ?? 0.5) - (mastery[b] ?? 0.5));
    targetSkill = skills.find((s) => s !== skill) ?? skills[0];
  }

  let best = null;
  let bestScore = -Infinity;
  for (const c of candidates) {
    let sc = -Math.abs(c.q.level - targetLevel) * 2;
    if (c.q.skill === targetSkill) sc += 3;
    if (mastery[c.q.skill] === undefined) sc += 1;
    if (sc > bestScore) {
      best = c;
      bestScore = sc;
    }
  }

  return { index: best.i, reason: `${verb}, next skill: "${best.q.skill}".` };
}