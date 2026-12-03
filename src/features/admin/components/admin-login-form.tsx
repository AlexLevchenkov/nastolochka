"use client";

import type { FormEvent } from "react";

export function AdminLoginForm({
  username,
  password,
  error,
  submitting,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
}: {
  username: string;
  password: string;
  error: string;
  submitting: boolean;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="w-full max-w-md rounded-2xl border border-[#dde3d4] bg-white p-7 shadow-sm"
    >
      <p className="mb-2 text-xs font-semibold tracking-[.16em] text-[#768068]">
        NASTOLOCHKA ADMIN
      </p>
      <h1 className="mb-6 font-serif text-3xl text-[#303d30]">
        Вхід до адмінки
      </h1>
      <label className="mb-4 block text-sm text-[#455342]">
        Ім’я користувача
        <input
          autoComplete="username"
          value={username}
          onChange={(event) => onUsernameChange(event.target.value)}
          className="mt-2 min-h-12 w-full rounded-lg border border-[#ccd4c4] px-3"
        />
      </label>
      <label className="block text-sm text-[#455342]">
        Пароль
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          className="mt-2 min-h-12 w-full rounded-lg border border-[#ccd4c4] px-3"
        />
      </label>
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-[#f7e5ce] px-4 py-3 text-sm text-[#805719]"
        >
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={submitting}
        className="mt-6 min-h-12 w-full rounded-lg bg-[#354e3a] px-5 text-sm font-medium text-white disabled:opacity-60"
      >
        {submitting ? "Вхід…" : "Увійти"}
      </button>
    </form>
  );
}
