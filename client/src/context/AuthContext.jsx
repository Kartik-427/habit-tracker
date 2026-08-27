import { createContext, useContext, useMemo, useState } from "react";
import api, { getErrorMessage } from "../lib/api";

const TOKEN_KEY = "habit_tracker_token";
const USER_KEY = "habit_tracker_user";
export const IANA_TIMEZONES = [
  "UTC",
  "America/Anchorage",
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Africa/Cairo",
  "Africa/Johannesburg",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Bangkok",
  "Asia/Singapore",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Australia/Perth",
  "Australia/Sydney",
  "Pacific/Auckland",
];

const AuthContext = createContext(null);
const detectedTimezone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY)) || null;
    } catch {
      return null;
    }
  });

  const saveSession = ({ token, user: nextUser }) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  };
  const authenticate = async (path, payload) => {
    try {
      const { data } = await api.post(`/auth/${path}`, payload);
      saveSession(data);
      return data.user;
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  };
  const login = (email, password) => authenticate("login", { email, password });
  const signup = (email, password, timezone) =>
    authenticate("register", { email, password, timezone });
  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      login,
      signup,
      logout,
      detectedTimezone: detectedTimezone(),
    }),
    [user],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
