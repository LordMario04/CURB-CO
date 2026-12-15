"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { FloatingNav } from "@/components/ui/floating-navbar";
import { navItems } from "@/lib/nav";

const API = "http://localhost:8081";

type Address = {
  id: number;
  label: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  neighborhood: string;
  additionalInfo: string | null;
  city: string;
  department: string;
  postalCode: string | null;
  isDefault: boolean;
};

type AddressForm = {
  label: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  neighborhood: string;
  additionalInfo: string;
  city: string;
  department: string;
  postalCode: string;
};

const emptyForm: AddressForm = {
  label: "",
  recipientName: "",
  phone: "",
  addressLine: "",
  neighborhood: "",
  additionalInfo: "",
  city: "",
  department: "",
  postalCode: "",
};

function Icon({ name, className = "" }: { name: string; className?: string }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
  };

  switch (name) {
    case "map":
      return (
        <svg {...common}>
          <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
          <path d="M9 3v15M15 6v15" />
        </svg>
      );

    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );

    case "edit":
      return (
        <svg {...common}>
          <path d="m16 4 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15z" />
        </svg>
      );

    case "trash":
      return (
        <svg {...common}>
          <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
        </svg>
      );

    case "pin":
      return (
        <svg {...common}>
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );

    case "phone":
      return (
        <svg {...common}>
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7l.4 2.8a2 2 0 0 1-.6 1.7L8.1 11a16 16 0 0 0 4.9 4.9l1.8-1.8a2 2 0 0 1 1.7-.6l2.8.4a2 2 0 0 1 1.7 2Z" />
        </svg>
      );

    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      );

    default:
      return null;
  }
}

export default function AddressesPage() {
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AddressForm>(emptyForm);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [defaultId, setDefaultId] = useState<number | null>(null);

  const handleUnauthorized = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("auth-change"));
    router.replace("/login?next=/account/addresses");
  }, [router]);

  const loadAddresses = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      handleUnauthorized();
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API}/api/addresses`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("No pudimos cargar tus direcciones.");
      }

      const data: Address[] = await response.json();
      setAddresses(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al cargar tus direcciones.",
      );
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadAddresses();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadAddresses]);

  function openCreateModal() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
    setModalOpen(true);
  }

  function openEditModal(address: Address) {
    setEditingId(address.id);

    setForm({
      label: address.label,
      recipientName: address.recipientName,
      phone: address.phone,
      addressLine: address.addressLine,
      neighborhood: address.neighborhood,
      additionalInfo: address.additionalInfo || "",
      city: address.city,
      department: address.department,
      postalCode: address.postalCode || "",
    });

    setError("");
    setMessage("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      handleUnauthorized();
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `${API}/api/addresses/${editingId}`
          : `${API}/api/addresses`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            label: form.label.trim(),
            recipientName: form.recipientName.trim(),
            phone: form.phone.trim(),
            addressLine: form.addressLine.trim(),
            neighborhood: form.neighborhood.trim(),
            additionalInfo: form.additionalInfo.trim(),
            city: form.city.trim(),
            department: form.department.trim(),
            postalCode: form.postalCode.trim(),
          }),
        },
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            data?.error ||
            "No fue posible guardar la dirección.",
        );
      }

      setModalOpen(false);
      setEditingId(null);
      setForm(emptyForm);

      setMessage(
        isEditing
          ? "Dirección actualizada correctamente."
          : "Dirección agregada correctamente.",
      );

      await loadAddresses();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al guardar la dirección.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "¿Estás seguro de que deseas eliminar esta dirección?",
    );

    if (!confirmed) return;

    const token = localStorage.getItem("token");

    if (!token) {
      handleUnauthorized();
      return;
    }

    setDeletingId(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API}/api/addresses/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("No fue posible eliminar la dirección.");
      }

      setMessage("Dirección eliminada correctamente.");
      await loadAddresses();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al eliminar la dirección.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSetDefault(id: number) {
    const token = localStorage.getItem("token");

    if (!token) {
      handleUnauthorized();
      return;
    }

    setDefaultId(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API}/api/addresses/${id}/default`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("No fue posible cambiar la dirección predeterminada.");
      }

      setMessage("Dirección predeterminada actualizada.");
      await loadAddresses();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al actualizar la dirección.",
      );
    } finally {
      setDefaultId(null);
    }
  }

  const inputClass =
    "w-full bg-[#0a0a0a] border border-white/10 px-4 py-3.5 text-sm text-white outline-none transition-colors placeholder:text-white/20 focus:border-[#FF3B30]";

  return (
    <main className="min-h-screen bg-[#0a0a0a] pb-24 text-white">
      <FloatingNav navItems={navItems} />

      <div className="mx-auto max-w-5xl px-5 pt-32 md:px-8">
        <Link
          href="/account"
          className="text-sm text-white/40 transition-colors hover:text-[#FF3B30]"
        >
          ← Volver a mi cuenta
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-10"
        >
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#FF3B30]">
            Mi cuenta / Direcciones
          </p>

          <h1 className="font-[var(--font-bebas)] text-5xl uppercase tracking-wide md:text-6xl">
            Mis direcciones<span className="text-[#FF3B30]">.</span>
          </h1>

          <p className="mt-3 text-sm text-white/40">
            Administra los lugares donde recibes tus pedidos.
          </p>
        </motion.div>

        <div className="mt-10 flex flex-col justify-between gap-5 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-medium uppercase tracking-wider">
              Direcciones guardadas
            </h2>
            <p className="mt-1 text-xs text-white/40">
              {addresses.length}{" "}
              {addresses.length === 1
                ? "dirección registrada"
                : "direcciones registradas"}
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-3 bg-[#FF3B30] px-6 py-4 text-[10px] font-bold uppercase tracking-[2px] transition-colors hover:bg-red-600"
          >
            <Icon name="plus" />
            Agregar dirección
          </button>
        </div>

        {message && (
          <p className="mt-5 border border-green-500/20 bg-green-500/5 p-4 text-xs text-green-400">
            {message}
          </p>
        )}

        {error && !modalOpen && (
          <div className="mt-5 border border-red-500/20 bg-red-500/5 p-4 text-xs text-red-400">
            {error}
            <button
              type="button"
              onClick={loadAddresses}
              className="ml-3 underline"
            >
              Reintentar
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-sm text-white/40">
            Cargando tus direcciones...
          </div>
        ) : addresses.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 flex flex-col items-center border border-dashed border-white/15 bg-[#111] px-6 py-16 text-center"
          >
            <div className="mb-5 flex h-16 w-16 items-center justify-center bg-[#FF3B30]/10 text-[#FF3B30]">
              <Icon name="map" className="h-8 w-8" />
            </div>

            <h3 className="text-lg font-medium uppercase tracking-wider">
              Aún no tienes direcciones
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-6 text-white/40">
              Agrega tu primera dirección para tenerla disponible al momento de
              realizar tus compras.
            </p>

            <button
              type="button"
              onClick={openCreateModal}
              className="mt-7 bg-[#FF3B30] px-6 py-4 text-[10px] font-bold uppercase tracking-widest transition-colors hover:bg-red-600"
            >
              Agregar mi primera dirección
            </button>
          </motion.div>
        ) : (
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {addresses.map((address, index) => (
              <motion.article
                key={address.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className={`border bg-[#111] p-6 transition-colors ${
                  address.isDefault
                    ? "border-[#FF3B30]/50"
                    : "border-white/[0.07]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#FF3B30]/10 text-[#FF3B30]">
                      <Icon name="pin" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold uppercase tracking-wider">
                        {address.label}
                      </h3>
                      <p className="mt-1 text-[10px] text-white/40">
                        {address.isDefault
                          ? "Dirección predeterminada"
                          : "Dirección guardada"}
                      </p>
                    </div>
                  </div>

                  {address.isDefault && (
                    <span className="shrink-0 border border-[#FF3B30]/30 px-2 py-1 text-[8px] uppercase tracking-wider text-[#FF3B30]">
                      Principal
                    </span>
                  )}
                </div>

                <div className="my-5 space-y-3 border-y border-white/[0.07] py-5">
                  <p className="text-sm font-medium">{address.recipientName}</p>

                  <div className="flex items-start gap-2 text-xs leading-5 text-white/50">
                    <Icon name="map" className="mt-0.5 shrink-0" />
                    <p>
                      {address.addressLine}
                      <br />
                      {address.neighborhood}
                      {address.additionalInfo && ` · ${address.additionalInfo}`}
                      <br />
                      {address.city}, {address.department}
                      {address.postalCode && ` · ${address.postalCode}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-white/50">
                    <Icon name="phone" className="shrink-0" />
                    {address.phone}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => openEditModal(address)}
                      className="inline-flex items-center gap-2 text-[10px] uppercase tracking-wider text-white/50 transition-colors hover:text-[#FF3B30]"
                    >
                      <Icon name="edit" className="h-4 w-4" />
                      Editar
                    </button>

                    <button
                      type="button"
                      disabled={deletingId === address.id}
                      onClick={() => handleDelete(address.id)}
                      className="inline-flex items-center gap-2 text-[10px] uppercase tracking-wider text-white/50 transition-colors hover:text-red-400 disabled:opacity-40"
                    >
                      <Icon name="trash" className="h-4 w-4" />
                      {deletingId === address.id ? "Eliminando..." : "Eliminar"}
                    </button>
                  </div>

                  {!address.isDefault && (
                    <button
                      type="button"
                      disabled={defaultId === address.id}
                      onClick={() => handleSetDefault(address.id)}
                      className="text-[9px] uppercase tracking-wider text-[#FF3B30] transition-colors hover:text-white disabled:opacity-40"
                    >
                      {defaultId === address.id
                        ? "Actualizando..."
                        : "Hacer principal"}
                    </button>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}

        <div className="mt-12 border-t border-white/[0.07] pt-7">
          <Link
            href="/account"
            className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[2px] text-white/40 transition-colors hover:text-[#FF3B30]"
          >
            <Icon name="arrow" className="rotate-180" />
            Volver a mi cuenta
          </Link>
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              className="my-auto w-full max-w-2xl border border-white/10 bg-[#111] p-6 md:p-9"
            >
              <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                  <p className="mb-2 text-[10px] uppercase tracking-[3px] text-[#FF3B30]">
                    Mi cuenta / Direcciones
                  </p>

                  <h2 className="font-[var(--font-bebas)] text-3xl uppercase tracking-wide md:text-4xl">
                    {editingId ? "Editar dirección" : "Nueva dirección"}
                    <span className="text-[#FF3B30]">.</span>
                  </h2>

                  <p className="mt-2 text-xs text-white/40">
                    Completa los datos para registrar tu dirección de entrega.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  aria-label="Cerrar formulario"
                  className="text-2xl leading-none text-white/40 transition-colors hover:text-white disabled:opacity-40"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-white/50">
                      Nombre de la dirección *
                    </label>
                    <input
                      name="label"
                      value={form.label}
                      onChange={handleChange}
                      placeholder="Ej. Casa, Trabajo"
                      required
                      maxLength={60}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-white/50">
                      Nombre del destinatario *
                    </label>
                    <input
                      name="recipientName"
                      value={form.recipientName}
                      onChange={handleChange}
                      placeholder="Nombre completo"
                      required
                      maxLength={100}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-white/50">
                      Teléfono *
                    </label>
                    <input
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="300 000 0000"
                      required
                      maxLength={30}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-white/50">
                      Dirección *
                    </label>
                    <input
                      name="addressLine"
                      value={form.addressLine}
                      onChange={handleChange}
                      placeholder="Calle, carrera, número..."
                      required
                      maxLength={150}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-white/50">
                      Barrio *
                    </label>
                    <input
                      name="neighborhood"
                      value={form.neighborhood}
                      onChange={handleChange}
                      placeholder="Nombre del barrio"
                      required
                      maxLength={100}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-white/50">
                      Información adicional
                    </label>
                    <input
                      name="additionalInfo"
                      value={form.additionalInfo}
                      onChange={handleChange}
                      placeholder="Apto, torre, interior..."
                      maxLength={200}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-white/50">
                      Ciudad *
                    </label>
                    <input
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Medellín"
                      required
                      maxLength={100}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-white/50">
                      Departamento *
                    </label>
                    <input
                      name="department"
                      value={form.department}
                      onChange={handleChange}
                      placeholder="Antioquia"
                      required
                      maxLength={100}
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-white/50">
                      Código postal
                    </label>
                    <input
                      name="postalCode"
                      value={form.postalCode}
                      onChange={handleChange}
                      placeholder="050001"
                      maxLength={20}
                      className={inputClass}
                    />
                  </div>
                </div>

                {error && (
                  <p className="border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-400">
                    {error}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="flex-1 border border-white/15 px-5 py-4 text-[10px] uppercase tracking-widest text-white/60 transition-colors hover:border-white/40 hover:text-white disabled:opacity-40"
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-[#FF3B30] px-5 py-4 text-[10px] font-bold uppercase tracking-widest transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving
                      ? "Guardando..."
                      : editingId
                        ? "Guardar cambios"
                        : "Agregar dirección"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
