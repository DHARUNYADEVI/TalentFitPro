const FILLERS = [
  "um", "umm", "uh", "uhh", "like", "you know", "basically",
  "actually", "literally", "i mean", "kind of", "sort of",
];

export function speechStats(text, seconds) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const lower = text.toLowerCase();
  const fillers = {};
  let totalFillers = 0;

  for (const f of FILLERS) {
    const m = lower.match(new RegExp(`\\b${f}\\b`, "g"));
    if (m) {
      fillers[f] = m.length;
      totalFillers += m.length;
    }
  }

  // Pace only makes sense if the person actually spoke for a few seconds
  const wpm = seconds >= 5 ? Math.round(words / (seconds / 60)) : null;
  return { words, fillers, totalFillers, wpm };
}