import { useMemo, useState } from "react";
import { CalendarDays, X } from "lucide-react";
import api, { getErrorMessage } from "../lib/api";

function dateInTimezone(dateValue, timezone) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(dateValue));
  const part = (type) => parts.find((item) => item.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export default function BackfillModal({ habit, timezone, onClose, onSuccess }) {
  const minDate = useMemo(
    () => dateInTimezone(habit.createdAt, timezone),
    [habit.createdAt, timezone],
  );
  const maxDate = useMemo(
    () => dateInTimezone(new Date(), timezone),
    [timezone],
  );
  const [date, setDate] = useState(maxDate);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api.post(`/habits/${habit.id}/checkin`, { date });
      await onSuccess();
      onClose();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backfill-title"
    >
      <form onSubmit={submit} className="card w-full max-w-md p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="backfill-title" className="text-xl font-bold">
              Backfill a check-in
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Log a past day for {habit.name}.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}
        <label className="label mt-5 block">
          Date
          <span className="relative mt-1 block">
            <CalendarDays
              className="pointer-events-none absolute left-3 top-3 text-slate-400"
              size={18}
            />
            <input
              className="input mt-0 pl-10"
              type="date"
              min={minDate}
              max={maxDate}
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </span>
        </label>
        <p className="mt-2 text-xs text-slate-500">
          Valid date range: from this habit's creation local date ({minDate})
          through today's local date ({maxDate}) in {timezone}.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn-secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save check-in"}
          </button>
        </div>
      </form>
    </div>
  );
}
