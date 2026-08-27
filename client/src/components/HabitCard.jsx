import {
  CalendarPlus,
  Check,
  Flame,
  History,
  Trash2,
  Trophy,
} from "lucide-react";

export default function HabitCard({
  habit,
  onCheckIn,
  onBackfill,
  onDelete,
  onShowHistory,
  checkingIn,
  deleting,
}) {
  const deleteHabit = () => {
    const confirmed = window.confirm(
      `Delete "${habit.name}" and all of its check-ins? This cannot be undone.`,
    );

    if (confirmed) onDelete(habit.id);
  };

  return (
    <article className="card flex flex-col p-5">
      <div className="flex min-h-16 items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{habit.name}</h2>
          {habit.description && (
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {habit.description}
            </p>
          )}
        </div>
        <button
          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
          aria-label={`Delete ${habit.name}`}
          title="Delete habit"
          disabled={deleting}
          onClick={deleteHabit}
        >
          <Trash2 size={17} />
        </button>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-orange-50 p-3">
          <dt className="flex items-center gap-1 text-xs font-semibold text-orange-700">
            <Flame size={15} fill="currentColor" /> Current streak
          </dt>
          <dd className="mt-1 text-2xl font-bold text-orange-950">
            {habit.currentStreak}
          </dd>
        </div>
        <div className="rounded-xl bg-violet-50 p-3">
          <dt className="flex items-center gap-1 text-xs font-semibold text-violet-700">
            <Trophy size={15} /> Longest streak
          </dt>
          <dd className="mt-1 text-2xl font-bold text-violet-950">
            {habit.longestStreak}
          </dd>
        </div>
      </dl>

      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {habit.isCheckedInToday ? (
          <button
            type="button"
            disabled
            className="btn justify-center bg-emerald-100 text-emerald-800"
          >
            <Check size={16} strokeWidth={3} /> Checked in today
          </button>
        ) : (
          <button
            className="btn-primary"
            disabled={checkingIn}
            onClick={() => onCheckIn(habit.id)}
          >
            {checkingIn ? "Checking in…" : "Check-in today"}
          </button>
        )}
        <button className="btn-secondary" onClick={() => onBackfill(habit)}>
          <CalendarPlus size={16} /> Backfill date
        </button>
      </div>

      <button
        className="btn-secondary mt-2 w-full"
        onClick={() => onShowHistory(habit)}
      >
        <History size={16} /> History
      </button>
    </article>
  );
}
