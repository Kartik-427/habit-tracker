import { CalendarDays, Clock3, ShieldCheck } from "lucide-react";

const features = [
  {
    icon: Clock3,
    title: "Localized to Your Day",
    text: "Your streaks reset when your clock strikes midnight, not on a random server clock.",
  },
  {
    icon: CalendarDays,
    title: "Flexible Backfilling",
    text: "Missed logging yesterday? Backfill past days without breaking your rhythm.",
  },
  {
    icon: ShieldCheck,
    title: "Honest Progress",
    text: "Clear streak insights computed accurately with every single check-in.",
  },
];

export default function LandingPage({ onGetStarted, onLogin }) {
  return (
    <main className="min-h-screen bg-gradient-to-b from-teal-50 via-slate-50 to-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <p className="text-lg font-bold tracking-tight">Habit Flow</p>
        <button className="btn-secondary" onClick={onLogin}>
          Login
        </button>
      </header>
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-16 text-center sm:px-8 sm:pt-24">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-700">
          A calmer daily practice
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">
          Build habits that fit your actual routine.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-600">
          A streak tracker that understands midnight in your part of the world.
          No broken streaks from time zone shifts.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <button className="btn-primary" onClick={onGetStarted}>
            Get started
          </button>
          <button className="btn-secondary" onClick={onLogin}>
            Login
          </button>
        </div>
        <div className="mt-20 grid gap-5 text-left md:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <article key={title} className="card p-6">
              <Icon className="text-teal-700" size={24} />
              <h2 className="mt-4 text-lg font-bold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
