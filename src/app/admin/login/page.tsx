"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AdminLoginForm } from "@admin/components";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        setError(
          typeof payload === "object" && payload !== null &&
            typeof Reflect.get(payload, "error") === "string"
            ? (Reflect.get(payload, "error") as string)
            : "Не вдалося увійти.",
        );
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Не вдалося увійти. Спробуйте ще раз.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f0] px-5">
      <AdminLoginForm
        username={username}
        password={password}
        error={error}
        submitting={submitting}
        onUsernameChange={setUsername}
        onPasswordChange={setPassword}
        onSubmit={submit}
      />
    </main>
  );
}
