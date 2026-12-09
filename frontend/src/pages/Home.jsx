import { Link } from "react-router-dom";

const FEATURES = [
  { title: "Resume match score", text: "Compare your resume with any job description and see exactly where you stand." },
  { title: "Skill gap finder", text: "Get a list of the skills the job wants that your resume is missing." },
  { title: "AI mock interviews", text: "Practise Technical, Project and HR rounds with questions built from your own profile." },
  { title: "Instant answer feedback", text: "Every answer is scored on clarity and depth, with a stronger sample answer." },
  { title: "Project grilling", text: "Face the follow-ups real interviewers ask about the projects on your resume." },
  { title: "Progress tracking", text: "Watch your scores improve across sessions and see which topics need work." },
];

const STEPS = [
  { n: "1", title: "Upload", text: "Add your resume and paste the job description." },
  { n: "2", title: "Analyse", text: "See your match score and missing skills." },
  { n: "3", title: "Practise", text: "Take a mock interview built from those gaps." },
  { n: "4", title: "Improve", text: "Review feedback and track your progress." },
];

const COMPARE = [
  ["Gives an ATS-style score", true, true],
  ["Finds skill gaps for a specific job", true, true],
  ["Generates questions from your gaps and projects", false, true],
  ["Scores your answers with feedback", false, true],
  ["Tracks improvement over time", false, true],
  ["Built for campus placement rounds", false, true],
];

function Home() {
  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-14 text-center space-y-6">
        <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold">
          Built for campus placements
        </span>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight">
          Don't just check your resume.
          <br />
          <span className="text-indigo-600">Practise the interview it leads to.</span>
        </h1>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto">
          Upload your resume, paste a job description, find your skill gaps, and rehearse
          with an AI interviewer that asks questions about your gaps and your own projects.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/analyze" className="px-6 py-3 rounded-md bg-indigo-500 hover:bg-indigo-600 text-white font-semibold">
            Start Resume Analysis
          </Link>
          <Link to="/mock-interview" className="px-6 py-3 rounded-md bg-slate-800 hover:bg-slate-700 text-white font-semibold">
            Practice Mock Interview
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-5xl mx-auto px-6 space-y-8">
        <h2 className="text-2xl font-bold text-slate-900 text-center">How it works</h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
          {STEPS.map((s) => (
            <div key={s.n} className="bg-white border rounded-xl p-5 space-y-2">
              <div className="w-8 h-8 rounded-full bg-indigo-500 text-white font-bold flex items-center justify-center">
                {s.n}
              </div>
              <h3 className="font-semibold text-slate-900">{s.title}</h3>
              <p className="text-sm text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 space-y-8">
        <h2 className="text-2xl font-bold text-slate-900 text-center">Everything you need to get ready</h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-white border rounded-xl p-5 space-y-2 hover:shadow-md transition">
              <h3 className="font-semibold text-slate-900">{f.title}</h3>
              <p className="text-sm text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section className="max-w-3xl mx-auto px-6 space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 text-center">How we're different</h2>
        <p className="text-center text-slate-600">
          Most resume checkers stop at a score. TalentFitPro closes the loop:
          analyse, practise, improve.
        </p>
        <div className="bg-white border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="text-left p-3">Feature</th>
                <th className="p-3">Typical resume checker</th>
                <th className="p-3 text-indigo-700">TalentFitPro</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([label, other, ours]) => (
                <tr key={label} className="border-t">
                  <td className="p-3 text-slate-800">{label}</td>
                  <td className="p-3 text-center">{other ? "Yes" : "No"}</td>
                  <td className="p-3 text-center font-semibold text-indigo-700">{ours ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-3xl mx-auto px-6 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Ready for your next interview?</h2>
        <Link to="/analyze" className="inline-block px-6 py-3 rounded-md bg-indigo-500 hover:bg-indigo-600 text-white font-semibold">
          Analyse my resume
        </Link>
      </section>
    </div>
  );
}

export default Home;