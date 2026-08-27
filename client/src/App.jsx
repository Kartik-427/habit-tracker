import { useEffect, useState } from "react";
import { AuthProvider, IANA_TIMEZONES, useAuth } from "./context/AuthContext";
import Dashboard from "./components/Dashboard";
import LandingPage from "./components/LandingPage";

function AuthScreen({ initialMode = "login" }) {
  const { login, signup, detectedTimezone } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [timezone, setTimezone] = useState(detectedTimezone);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const zones = IANA_TIMEZONES.includes(timezone)
    ? IANA_TIMEZONES
    : [timezone, ...IANA_TIMEZONES];
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      mode === "login"
        ? await login(email, password)
        : await signup(email, password, timezone);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-md p-7 sm:p-9">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-teal-700">
          Habit Flow
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          {mode === "login" ? "Welcome back" : "Build your rhythm"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Timezone-aware streaks that follow your day.
        </p>
        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        <label className="label mt-6 block">
          Email
          <input
            className="input"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="label mt-4 block">
          Password
          <input
            className="input"
            type="password"
            minLength="8"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {mode === "signup" && (
          <label className="label mt-4 block">
            Your timezone
            <select
              className="input"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
            >
              {zones.map((zone) => (
                <option key={zone}>{zone}</option>
              ))}
            </select>
          </label>
        )}
        <button className="btn-primary mt-6 w-full" disabled={loading}>
          {loading
            ? "Please wait…"
            : mode === "login"
              ? "Log in"
              : "Create account"}
        </button>
        <button
          type="button"
          className="mt-5 w-full text-sm font-semibold text-teal-700 hover:text-teal-900"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError("");
          }}
        >
          {mode === "login"
            ? "Need an account? Sign up"
            : "Already have an account? Log in"}
        </button>
      </form>
    </main>
  );
}

function navigate(path) {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}
function AppContent() {
  const { user } = useAuth();
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => {
    const update = () => setPath(window.location.pathname);
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  useEffect(() => {
    if (user && path !== "/dashboard") navigate("/dashboard");
  }, [user, path]);
  if (user) return <Dashboard />;
  if (path === "/login") return <AuthScreen initialMode="login" />;
  if (path === "/signup") return <AuthScreen initialMode="signup" />;
  return (
    <LandingPage
      onGetStarted={() => navigate("/signup")}
      onLogin={() => navigate("/login")}
    />
  );
}
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
