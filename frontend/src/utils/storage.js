const SESSIONS_KEY = "tfp_sessions";
const ANALYSIS_KEY = "tfp_analysis";

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: ignore */
  }
}

export const loadSessions = () => read(SESSIONS_KEY, []);

export function saveSession(session) {
  const all = loadSessions();
  all.push({ ...session, id: Date.now(), date: new Date().toISOString() });
  write(SESSIONS_KEY, all.slice(-50));
}

export const clearSessions = () => write(SESSIONS_KEY, []);

export const loadAnalysis = () => read(ANALYSIS_KEY, null);

export const saveAnalysis = (a) =>
  write(ANALYSIS_KEY, { ...a, date: new Date().toISOString() });
const PRACTICE_KEY = "tfp_practice";


export function loadPractice() {
  try {
    const data = JSON.parse(localStorage.getItem("practice") || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}


export function savePractice(attempt) {
  const all = loadPractice();
  all.push({ ...attempt, id: Date.now(), date: new Date().toISOString() });
  write(PRACTICE_KEY, all.slice(-50));
}