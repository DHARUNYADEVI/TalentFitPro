import { Link, NavLink } from "react-router-dom";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/analyze", label: "Resume Analysis" },
  { to: "/mock-interview", label: "Mock Interview" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/practice", label: "Practice" },
];

const linkClass = ({ isActive }) =>
  `px-3 py-1.5 rounded-md text-sm font-medium transition ${
    isActive
      ? "bg-indigo-50 text-indigo-700"
      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
  }`;

export default function Navbar() {
  return (
    <header className="sticky top-0 z-10 backdrop-blur bg-white/80 border-b border-slate-200">
      <nav className="max-w-6xl mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-2">
        <Link to="/" className="text-xl font-bold text-slate-900">
          TalentFit<span className="text-indigo-600">Pro</span>
        </Link>

        <div className="flex flex-wrap items-center gap-1">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}