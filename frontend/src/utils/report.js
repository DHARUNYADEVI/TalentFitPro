import { jsPDF } from "jspdf";
import { loadAnalysis, loadSessions } from "./storage";

const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);

export function downloadReport() {
  const analysis = loadAnalysis();
  const sessions = loadSessions();
  const items = sessions.flatMap((s) => s.items.map((i) => ({ ...i, round: s.round })));

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  let y = M;

  const ensure = (h) => {
    if (y + h > H - M) {
      doc.addPage();
      y = M;
    }
  };

  const heading = (t) => {
    ensure(44);
    y += 12;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(79, 70, 229);
    doc.text(t, M, y);
    y += 18;
    doc.setTextColor(30, 41, 59);
  };

  const text = (t, { bold = false, size = 10.5, indent = 0 } = {}) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    for (const line of doc.splitTextToSize(String(t), W - 2 * M - indent)) {
      ensure(15);
      doc.text(line, M + indent, y);
      y += 14;
    }
  };

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(30, 41, 59);
  doc.text("TalentFitPro", M, y);
  y += 22;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(100, 116, 139);
  doc.text("Interview Readiness Report", M, y);
  y += 15;
  doc.setFontSize(9);
  doc.text(`Generated on ${new Date().toLocaleString()}`, M, y);
  y += 6;
  doc.setTextColor(30, 41, 59);

  // 1. Resume match
  heading("1. Resume match");
  if (analysis) {
    text(`Match score: ${analysis.score}%`, { bold: true, size: 12 });
    text(`Skills you have: ${analysis.matched?.length ? analysis.matched.join(", ") : "none found"}`);
    text(`Skills to add: ${analysis.missing?.length ? analysis.missing.join(", ") : "nothing missing"}`);
  } else {
    text("No resume analysis found. Run Resume Analysis first.");
  }

  // 2. Progress
  heading("2. Interview progress");
  if (sessions.length) {
    text(`Sessions: ${sessions.length}   |   Answers: ${items.length}   |   Average score: ${avg(items.map((i) => i.score)).toFixed(1)}/10`);
    y += 4;
    for (const s of sessions.slice(-10)) {
      text(`${new Date(s.date).toLocaleDateString()}  -  ${s.round} round  -  ${s.items.length} answers  -  average ${Number(s.avg).toFixed(1)}/10`, { indent: 8 });
    }
    const basic = items.filter((i) => i.offline).length;
    if (basic) {
      y += 4;
      text(`Note: ${basic} answer(s) used a basic length-based score because the AI service was unavailable.`, { size: 9 });
    }
  } else {
    text("No interview sessions yet.");
  }

  // 3. Latest session detail
  if (sessions.length) {
    const last = sessions[sessions.length - 1];
    heading(`3. Latest session detail (${last.round})`);
    last.items.slice(0, 10).forEach((it, i) => {
      text(`Q${i + 1}. ${it.question}`, { bold: true });
      text(`Score ${it.score}/10 (clarity ${it.clarity}, depth ${it.depth})`, { indent: 10 });
      if (it.feedback) text(`Feedback: ${it.feedback}`, { indent: 10, size: 10 });
      y += 4;
    });
  }

  // 4. Speaking
  const voice = items.filter((i) => i.wpm);
  if (voice.length) {
    heading("4. Speaking");
    text(`Average pace: ${Math.round(avg(voice.map((i) => i.wpm)))} words per minute (a common target is 110 to 160).`);
    text(`Filler words per answer: ${avg(voice.map((i) => i.fillers || 0)).toFixed(1)}`);
  }

  // 5. Next steps
  heading("5. Recommended next steps");
  const steps = [];
  if (analysis?.missing?.length) steps.push(`Learn or add projects for: ${analysis.missing.slice(0, 8).join(", ")}.`);
  const weak = [...items].sort((a, b) => a.score - b.score).filter((i) => i.score < 7).slice(0, 3);
  weak.forEach((w) => steps.push(`Revisit: ${w.question} (scored ${w.score}/10).`));
  if (!steps.length) steps.push("Keep practising across all three rounds to stay interview-ready.");
  steps.forEach((s) => text(`- ${s}`));

  doc.save("TalentFitPro-report.pdf");
}