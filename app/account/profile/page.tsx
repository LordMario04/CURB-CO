
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { FloatingNav } from "@/components/ui/floating-navbar";
import { navItems } from "@/lib/nav";

const API = "http://localhost:8081";

interface User {
  firstName: string;
  lastName: string;
  email: string;
}

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<User>({
    firstName: "",
    lastName: "",
    email: "",
  });

  const [form, setForm] = useState<User>({
    firstName: "",
    lastName: "",
    email: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }

    const timeoutId = window.setTimeout(() => {
      try {
        const parsedUser: User = JSON.parse(storedUser);

        setUser(parsedUser);
        setForm(parsedUser);
      } catch {
        localStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      setLoading(false);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API}/api/users/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "No fue posible actualizar el perfil."
        );
      }

      const updatedUser: User = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
      };

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setUser(updatedUser);
      setForm(updatedUser);

      window.dispatchEvent(new Event("auth-change"));

      setMessage("Tu información se actualizó correctamente.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al actualizar tu perfil."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white">
        <p className="text-sm text-gray-400">Cargando perfil...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white pb-24">
      <FloatingNav navItems={navItems} />

      <div className="max-w-5xl mx-auto px-6 pt-32">
        <Link
          href="/account"
          className="text-sm text-gray-500 hover:text-[#FF3B30] transition-colors"
        >
          ← Volver a mi cuenta
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-10"
        >
          <p className="text-[#FF3B30] text-xs tracking-[0.3em] uppercase mb-3">
            Mi cuenta / Información personal
          </p>

          <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-tight">
            Mi perfil
          </h1>

          <p className="text-gray-500 mt-3 text-sm">
            Administra tu información personal de CURB-CO.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-[260px_1fr] gap-10 mt-12">
          <aside className="border border-white/10 bg-[#111] p-6 h-fit">
            <div className="w-16 h-16 rounded-full bg-[#FF3B30] flex items-center justify-center text-2xl font-bold text-white">
              {user.firstName.charAt(0).toUpperCase()}
              {user.lastName.charAt(0).toUpperCase()}
            </div>

            <h2 className="font-semibold text-lg mt-5">
              {user.firstName} {user.lastName}
            </h2>

            <p className="text-gray-500 text-xs mt-1 break-all">
              {user.email}
            </p>

            <div className="border-t border-white/10 mt-6 pt-5">
              <p className="text-[10px] text-gray-600 uppercase tracking-widest">
                Estado de cuenta
              </p>
              <p className="text-sm text-green-500 mt-2">
                ● Cuenta activa
              </p>
            </div>
          </aside>

          <section className="border border-white/10 bg-[#111] p-6 md:p-9">
            <div className="mb-8">
              <h2 className="text-xl font-semibold uppercase">
                Datos personales
              </h2>
              <p className="text-gray-500 text-sm mt-2">
                Mantén tus datos actualizados.
              </p>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-3">
                    Nombre
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                    className="w-full bg-[#0a0a0a] border border-white/10 px-4 py-4 text-sm outline-none focus:border-[#FF3B30] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-3">
                    Apellido
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    required
                    className="w-full bg-[#0a0a0a] border border-white/10 px-4 py-4 text-sm outline-none focus:border-[#FF3B30] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-3">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full bg-[#0a0a0a] border border-white/10 px-4 py-4 text-sm outline-none focus:border-[#FF3B30] transition-colors"
                />
              </div>

              {error && (
                <p className="text-sm text-red-400">{error}</p>
              )}

              {message && (
                <p className="text-sm text-green-400">{message}</p>
              )}

              <div className="flex flex-wrap gap-4 pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#FF3B30] hover:bg-red-600 disabled:opacity-50 px-7 py-4 text-xs font-bold uppercase tracking-widest transition-colors"
                >
                  {saving ? "Guardando..." : "Guardar cambios"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setForm(user);
                    setError("");
                    setMessage("");
                  }}
                  className="border border-white/15 hover:border-white/40 px-7 py-4 text-xs font-bold uppercase tracking-widest transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
