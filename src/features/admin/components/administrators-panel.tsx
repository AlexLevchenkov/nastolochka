"use client";

import { FormEvent, useEffect, useState } from "react";

type AdminUser = {
  id: number;
  username: string;
  role: "owner" | "admin";
  active: boolean;
  createdAt: string;
};

type AdminSession = {
  id: string;
  userId: number;
  username: string;
  expiresAt: string;
  createdAt: string;
  current: boolean;
};

export function AdministratorsPanel({
  onPasswordChanged,
}: {
  onPasswordChanged?: () => void;
}) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [sessions, setSessions] = useState<AdminSession[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"owner" | "admin">("admin");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const [usersResponse, sessionsResponse, meResponse] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/admin/sessions"),
      fetch("/api/admin/auth/me"),
    ]);
    if (!usersResponse.ok || !sessionsResponse.ok || !meResponse.ok) {
      throw new Error("Не вдалося завантажити адміністраторів.");
    }
    const usersPayload = await usersResponse.json() as { users: AdminUser[] };
    const sessionsPayload = await sessionsResponse.json() as { sessions: AdminSession[] };
    const mePayload = await meResponse.json() as { user: { id: number } };
    setUsers(usersPayload.users);
    setSessions(sessionsPayload.sessions);
    setCurrentUserId(mePayload.user.id);
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void load().catch((loadError) => {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Не вдалося завантажити.",
        );
      });
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const response = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, role }),
    });
    const payload = await response.json() as { error?: string };
    if (!response.ok) {
      setError(payload.error ?? "Не вдалося створити акаунт.");
      return;
    }
    setUsername("");
    setPassword("");
    setRole("admin");
    setMessage("Акаунт створено.");
    await load();
  }

  async function changeRole(user: AdminUser, nextRole: "owner" | "admin") {
    const response = await fetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    const payload = await response.json() as { error?: string };
    if (!response.ok) {
      setError(payload.error ?? "Не вдалося змінити роль.");
      return;
    }
    setError("");
    setMessage("Роль змінено.");
    await load();
  }

  async function deactivateUser(user: AdminUser) {
    if (!window.confirm(`Деактивувати акаунт "${user.username}"?`)) {
      return;
    }
    const response = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
    const payload = await response.json() as { error?: string };
    if (!response.ok) {
      setError(payload.error ?? "Не вдалося деактивувати акаунт.");
      return;
    }
    setError("");
    setMessage("Акаунт деактивовано.");
    await load();
  }

  async function revokeSession(session: AdminSession) {
    if (!window.confirm(`Відкликати сесію ${session.username}?`)) {
      return;
    }
    const response = await fetch(`/api/admin/sessions/${session.id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Не вдалося відкликати сесію.");
      return;
    }
    setError("");
    setMessage("Сесію відкликано.");
    await load();
  }

  async function revokeUserSessions(user: AdminUser) {
    if (!window.confirm(`Відкликати всі сесії акаунта "${user.username}"?`)) {
      return;
    }
    const response = await fetch(`/api/admin/users/${user.id}/sessions`, { method: "DELETE" });
    if (!response.ok) {
      setError("Не вдалося відкликати сесії.");
      return;
    }
    setError("");
    setMessage("Сесії акаунта відкликано.");
    await load();
  }

  async function changePassword(user: AdminUser) {
    const nextPassword = window.prompt("Новий пароль (мінімум 12 символів):");
    if (!nextPassword) {
      return;
    }
    const response = await fetch("/api/admin/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, password: nextPassword }),
    });
    const payload = await response.json() as { error?: string; changedOwnPassword?: boolean };
    if (!response.ok) {
      setError(payload.error ?? "Не вдалося змінити пароль.");
      return;
    }
    if (payload.changedOwnPassword) {
      onPasswordChanged?.();
      return;
    }
    setError("");
    setMessage("Пароль змінено.");
    await load();
  }

  return (
    <section className="space-y-6">
      {message && <p role="status" className="rounded-lg bg-[#e1ead8] px-4 py-3 text-sm">{message}</p>}
      {error && <p role="alert" className="rounded-lg bg-[#f7e5ce] px-4 py-3 text-sm text-[#805719]">{error}</p>}

      <div className="rounded-xl border border-[#dde3d4] bg-white p-5">
        <h2 className="mb-4 font-serif text-2xl">Створити адміністратора</h2>
        <form onSubmit={createUser} className="grid gap-3 md:grid-cols-[1fr_1fr_180px_auto]">
          <input
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Ім’я користувача"
            className="min-h-12 rounded-lg border border-[#ccd4c4] px-3"
          />
          <input
            required
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Пароль (12+ символів)"
            className="min-h-12 rounded-lg border border-[#ccd4c4] px-3"
          />
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as "owner" | "admin")}
            className="min-h-12 rounded-lg border border-[#ccd4c4] px-3"
          >
            <option value="admin">admin</option>
            <option value="owner">owner</option>
          </select>
          <button type="submit" className="min-h-12 rounded-lg bg-[#354e3a] px-4 text-sm text-white">
            Створити
          </button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#dde3d4] bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#dde3d4]">
              <th className="px-4 py-3">Акаунт</th>
              <th className="px-4 py-3">Роль</th>
              <th className="px-4 py-3">Статус</th>
              <th className="px-4 py-3">Дії</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-[#eef0e8]">
                <td className="px-4 py-3">{user.username}</td>
                <td className="px-4 py-3">
                  <select
                    value={user.role}
                    disabled={!user.active}
                    onChange={(event) => void changeRole(user, event.target.value as "owner" | "admin")}
                    className="min-h-11 rounded-lg border border-[#ccd4c4] px-2"
                  >
                    <option value="admin">admin</option>
                    <option value="owner">owner</option>
                  </select>
                </td>
                <td className="px-4 py-3">{user.active ? "Активний" : "Деактивований"}</td>
                <td className="flex flex-wrap gap-2 px-4 py-3">
                  {user.active && (
                    <>
                      <button onClick={() => void changePassword(user)} className="min-h-11 rounded-lg border px-3">Пароль</button>
                      <button onClick={() => void revokeUserSessions(user)} className="min-h-11 rounded-lg border px-3">Відкликати сесії</button>
                      {user.id !== currentUserId && (
                        <button onClick={() => void deactivateUser(user)} className="min-h-11 rounded-lg border border-[#d7b39b] px-3 text-[#805719]">Деактивувати</button>
                      )}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#dde3d4] bg-white">
        <h2 className="px-4 pt-4 font-serif text-2xl">Активні сесії</h2>
        <table className="mt-3 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#dde3d4]">
              <th className="px-4 py-3">Акаунт</th>
              <th className="px-4 py-3">Створено</th>
              <th className="px-4 py-3">Діє до</th>
              <th className="px-4 py-3">Дія</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr key={session.id} className="border-b border-[#eef0e8]">
                <td className="px-4 py-3">{session.username}{session.current ? " (поточна)" : ""}</td>
                <td className="px-4 py-3">{new Date(session.createdAt).toLocaleString("uk-UA")}</td>
                <td className="px-4 py-3">{new Date(session.expiresAt).toLocaleString("uk-UA")}</td>
                <td className="px-4 py-3">
                  <button onClick={() => void revokeSession(session)} className="min-h-11 rounded-lg border px-3">Відкликати</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
