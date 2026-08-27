import { CheckCircle2, Clock3, X } from "lucide-react";

function formatUtcTimestamp(timestamp) {
  return new Date(timestamp).toISOString().replace(".000Z", "Z");
}

export default function HistoryModal({ habit, onClose }) {
  const checkIns = [...(habit.checkIns || [])].sort((a, b) =>
    a.localDateStr.localeCompare(b.localDateStr),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-title"
    >
      <section className="card w-full max-w-md p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-teal-700">
              Check-in history
            </p>
            <h2 id="history-title" className="mt-1 text-xl font-bold">
              {habit.name}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {checkIns.length}{" "}
              {checkIns.length === 1 ? "check-in" : "check-ins"} logged
            </p>
          </div>
          <button
            type="button"
            aria-label="Close history"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        {checkIns.length ? (
          <ul className="mt-5 max-h-80 space-y-2 overflow-y-auto pr-1">
            {checkIns.map((checkIn) => (
              <li
                key={checkIn.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-slate-900">
                    {checkIn.localDateStr}
                  </span>
                  <span className="badge bg-emerald-100 text-emerald-800">
                    <CheckCircle2 size={14} /> Completed
                  </span>
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
                  <Clock3 size={14} /> Logged at{" "}
                  {formatUtcTimestamp(checkIn.utcTimestamp)} UTC
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            No check-ins have been logged yet.
          </p>
        )}
      </section>
    </div>
  );
}
