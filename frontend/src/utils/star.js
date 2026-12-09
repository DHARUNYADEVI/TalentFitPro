const RULES = {
  situation: {
    label: "Situation",
    hint: "Set the scene: where and when.",
    re: /\b(when|while|during|at (my|our)|in (my|our)|our team|my team|project|internship|college|last (year|semester)|once|one time)\b/i,
  },
  task: {
    label: "Task",
    hint: "What was your responsibility or goal?",
    re: /\b(i was (responsible|asked|assigned|tasked)|my (task|role|goal|responsibility|job)|needed to|had to|goal was|objective|was supposed to)\b/i,
  },
  action: {
    label: "Action",
    hint: "What did you personally do?",
    re: /\bi (decided|built|created|designed|implemented|led|organi[sz]ed|wrote|developed|fixed|proposed|started|talked|discussed|reached out|divided|planned|suggested|worked|set up|asked|took)\b/i,
  },
  result: {
    label: "Result",
    hint: "What was the outcome? Add a number if you can.",
    re: /\b(result(ed)?|as a result|outcome|achieved|improved|reduced|increased|saved|delivered|won|completed|successfully|finally|ended up|learned|learnt)\b|\d+\s?%|\b\d+x\b/i,
  },
};

export function starCheck(text) {
  return Object.entries(RULES).map(([key, r]) => ({
    key,
    label: r.label,
    hint: r.hint,
    found: r.re.test(text),
  }));
}