"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed.");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF8EF] px-5">
      <div className="w-full max-w-sm rounded-xl2 border border-[#E9E5DB] bg-white p-8 shadow-soft">
        <div className="flex flex-col items-center">
          <div className="flex h-16 w-28 items-center justify-center">
            <Image
              src="/images/logo.png"
              alt="Ivalincare Logo"
              width={110}
              height={64}
              style={{ objectFit: "contain" }}
              className="h-14 w-auto object-contain"
            />
          </div>
          <h1 className="mt-3 font-display text-xl font-bold text-[#168B20]">Ivalincare Admin</h1>
          <p className="text-xs text-[#666666]">Sign in to manage your store</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#202020]/75">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E9E5DB] px-4 py-2.5 text-sm text-[#202020] outline-none focus:border-[#4CAF50]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#202020]/75">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E9E5DB] px-4 py-2.5 text-sm text-[#202020] outline-none focus:border-[#4CAF50]"
            />
          </label>

          {error && <p className="text-sm text-[#DC2626]">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#4CAF50] px-8 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-[#168B20] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
