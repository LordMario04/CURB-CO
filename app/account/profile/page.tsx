"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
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
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const [avatarUrl, setAvatarUrl] = useState("/images/foto-perfil.jpg");
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarError, setAvatarError] = useState("");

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

        const savedAvatar = localStorage.getItem("avatarUrl");

        if (savedAvatar) {
          setAvatarUrl(savedAvatar);
        }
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

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setAvatarError("");
    setAvatarPreview("");

    if (!file.type.startsWith("image/")) {
      setAvatarError("Selecciona un archivo de imagen válido.");
      e.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      setAvatarError("La imagen no puede superar 1 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarPreview(reader.result);
      }
    };

    reader.onerror = () => {
      setAvatarError("No fue posible cargar la imagen.");
    };

    reader.readAsDataURL(file);
  };

  const handleSaveAvatar = () => {
    if (!avatarPreview) return;

    try {
      localStorage.setItem("avatarUrl", avatarPreview);

      setAvatarUrl(avatarPreview);
      setAvatarPreview("");
      setAvatarError("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      window.dispatchEvent(new Event("auth-change"));
      setMessage("Tu fotografía se actualizó correctamente.");
    } catch {
      setAvatarError(
        "No hay espacio disponible para guardar la imagen. Prueba con una imagen más pequeña.",
      );
    }
  };

  const handleCancelAvatar = () => {
    setAvatarPreview("");
    setAvatarError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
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
          data.message || data.error || "No fue posible actualizar el perfil.",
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
          : "Ocurrió un error al actualizar tu perfil.",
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
            <div className="flex flex-col items-center sm:items-start">
              <div className="relative w-20 h-20 overflow-hidden rounded-full border border-[#FF3B30]/40">
                <Image
                  src={avatarPreview || avatarUrl}
                  alt="Fotografía de perfil"
                  fill
                  unoptimized
                  sizes="88px"
                  className="object-cover"
                />
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 text-[10px] uppercase tracking-widest text-[#FF3B30] hover:text-white transition-colors"
              >
                Cambiar imagen de perfil
              </button>

              {avatarPreview && (
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    type="button"
                    onClick={handleSaveAvatar}
                    className="bg-[#FF3B30] px-4 py-2 text-[10px] uppercase tracking-widest hover:bg-red-600 transition-colors"
                  >
                    Guardar fotografía
                  </button>

                  <button
                    type="button"
                    onClick={handleCancelAvatar}
                    className="border border-white/20 px-4 py-2 text-[10px] uppercase tracking-widest hover:border-white/50 transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              )}

              {avatarError && (
                <p className="mt-3 text-xs text-red-400">{avatarError}</p>
              )}
            </div>

            <h2 className="font-semibold text-lg mt-5">
              {user.firstName} {user.lastName}
            </h2>

            <p className="text-gray-500 text-xs mt-1 break-all">{user.email}</p>

            <div className="border-t border-white/10 mt-6 pt-5">
              <p className="text-[10px] text-gray-600 uppercase tracking-widest">
                Estado de cuenta
              </p>
              <p className="text-sm text-green-500 mt-2">● Cuenta activa</p>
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

              {error && <p className="text-sm text-red-400">{error}</p>}

              {message && <p className="text-sm text-green-400">{message}</p>}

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
