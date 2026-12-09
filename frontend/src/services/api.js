const BASE = "http://localhost:5000/api";

async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export async function analyzeResume(file, jobDescription) {
  const form = new FormData();
  form.append("resume", file);
  form.append("job_description", jobDescription);
  return handle(await fetch(`${BASE}/analyze`, { method: "POST", body: form }));
}

const postJson = async (path, body) =>
  handle(
    await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  );

export const getQuestion = (payload) => postJson("/interview/question", payload);
export const evaluateAnswer = (payload) => postJson("/interview/evaluate", payload);
export const getQuestions = (payload) => postJson("/questions", payload);
export const getInterviewSet = (payload) => postJson("/interview/set", payload);