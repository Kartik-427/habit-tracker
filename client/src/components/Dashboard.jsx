import { useEffect, useState } from "react";
import { CirclePlus, LogOut, Sparkles, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../lib/api";
import HabitCard from "./HabitCard";
import BackfillModal from "./BackfillModal";
import HistoryModal from "./HistoryModal";

function CreateHabitModal({ onClose, onCreate }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onCreate({ name, description });
      onClose();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
      role="dialog"
      aria-modal="true"
    >
      <form onSubmit={submit} className="card w-full max-w-md p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Create a habit</h2>
            <p className="mt-1 text-sm text-slate-600">
              Keep it small and repeatable.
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
          <p
            role="alert"
            className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        <label className="label mt-5 block">
          Habit name
          <input
            className="input"
            required
            maxLength="120"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="label mt-4 block">
          Description{" "}
          <span className="font-normal text-slate-400">(optional)</span>
          <textarea
            className="input min-h-24 resize-y"
            maxLength="500"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn-secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" disabled={saving}>
            {saving ? "Creating…" : "Create habit"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [backfillHabit, setBackfillHabit] = useState(null);
  const [historyHabit, setHistoryHabit] = useState(null);
  const [checkingId, setCheckingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const loadHabits = async () => {
    setError("");
    try {
      const { data } = await api.get("/habits");
      setHabits(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not load your habits."));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadHabits();
  }, []);
  const createHabit = async (values) => {
    try {
      const { data } = await api.post("/habits", values);
      setHabits((current) => [...current, data]);
    } catch (requestError) {
      throw new Error(getErrorMessage(requestError));
    }
  };
  const checkIn = async (habitId) => {
    setCheckingId(habitId);
    setError("");
    try {
      await api.post(`/habits/${habitId}/checkin`);
      await loadHabits();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setCheckingId(null);
    }
  };
  const deleteHabit = async (habitId) => {
    setDeletingId(habitId);
    setError("");
    try {
      await api.delete(`/habits/${habitId}`);
      setHabits((current) => current.filter((habit) => habit.id !== habitId));
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not delete this habit."));
    } finally {
      setDeletingId(null);
    }
  };
  const logOut = () => {
    logout();
    window.history.pushState({}, "", "/");
    window.dispatchEvent(new PopStateEvent("popstate"));
  };
  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="flex items-center gap-2 text-lg font-bold">
              <Sparkles className="text-teal-600" /> Habit Flow
            </p>
            <p className="mt-1 text-sm text-slate-600">{user.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="badge bg-teal-50 text-teal-800">
              {user.timezone}
            </span>
            <button className="btn-secondary px-3" onClick={logOut}>
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-teal-700">
              Your dashboard
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
              Keep your streak going.
            </h1>
          </div>
          <button className="btn-primary" onClick={() => setCreating(true)}>
            <CirclePlus size={18} /> Create habit
          </button>
        </div>
        {error && (
          <div
            role="alert"
            className="mt-7 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}
        {loading ? (
          <p className="mt-10 text-slate-600">Loading habits…</p>
        ) : habits.length ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                checkingIn={checkingId === habit.id}
                deleting={deletingId === habit.id}
                onCheckIn={checkIn}
                onBackfill={setBackfillHabit}
                onDelete={deleteHabit}
                onShowHistory={setHistoryHabit}
              />
            ))}
          </div>
        ) : (
          <div className="card mt-8 max-w-xl p-8 text-center">
            <h2 className="text-xl font-bold">Start with one habit</h2>
            <p className="mt-2 text-sm text-slate-600">
              Small daily actions add up faster than you think.
            </p>
            <button
              className="btn-primary mt-5"
              onClick={() => setCreating(true)}
            >
              Create your first habit
            </button>
          </div>
        )}
      </section>
      {creating && (
        <CreateHabitModal
          onClose={() => setCreating(false)}
          onCreate={createHabit}
        />
      )}
      {backfillHabit && (
        <BackfillModal
          habit={backfillHabit}
          timezone={user.timezone}
          onClose={() => setBackfillHabit(null)}
          onSuccess={loadHabits}
        />
      )}
      {historyHabit && (
        <HistoryModal
          habit={historyHabit}
          onClose={() => setHistoryHabit(null)}
        />
      )}
    </main>
  );
}
