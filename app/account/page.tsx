
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import Image from "next/image";
import { FloatingNav } from "@/components/ui/floating-navbar";
import { navItems } from "@/lib/nav";

const API = "http://localhost:8081";

type Order = {
  id: number;
  reference: string;
  status: string;
  totalCents: number;
  createdAt: string;
};

type UserInfo = {
  firstName: string;
  lastName: string;
  email: string;
};

function getInitials(name: string) {
  if (!name.trim()) return "CC";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const accountSections = [
  {
    title: "Información personal",
    description: "Gestiona tus datos personales",
    icon: "user",
    href: "/account/profile",
    available: false,
  },
  {
    title: "Mi wishlist",
    description: "Tus productos favoritos",
    icon: "heart",
    href: "/account/wishlist",
    available: false,
  },
  {
    title: "Mis direcciones",
    description: "Gestiona tus direcciones de entrega",
    icon: "map",
    href: "/account/addresses",
    available: false,
  },
  {
    title: "Mis preferencias",
    description: "Tallas, categorías y marcas favoritas",
    icon: "ruler",
    href: "/account/preferences",
    available: false,
  },
  {
    title: "Configuración",
    description: "Seguridad y notificaciones",
    icon: "settings",
    href: "/account/settings",
    available: false,
  },
];

function Icon({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  const common = {
    width: 21,
    height: 21,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
  };

  switch (name) {
    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
        </svg>
      );

    case "heart":
      return (
        <svg {...common}>
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </svg>
      );

    case "map":
      return (
        <svg {...common}>
          <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
          <path d="M9 3v15M15 6v15" />
        </svg>
      );

    case "ruler":
      return (
        <svg {...common}>
          <rect x="2" y="7" width="20" height="10" rx="2" />
          <path d="M7 7v4M11 7v2M15 7v4M19 7v2" />
        </svg>
      );

    case "settings":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-2 .9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-2-.9l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2.2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 2-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 2 .9l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2.1Z" />
        </svg>
      );

    case "package":
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="M3 8v9l9 5 9-5V8M12 13v9M7.5 5.5l9 5" />
        </svg>
      );

    case "logout":
      return (
        <svg {...common}>
          <path d="M10 17l5-5-5-5M15 12H3" />
          <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
        </svg>
      );

    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      );

    case "ticket":
      return (
        <svg {...common}>
          <path d="M2 9a3 3 0 0 0 0 6v3h20v-3a3 3 0 0 1 0-6V6H2v3Z" />
          <path d="M13 6v2m0 4v2m0 4v2" />
        </svg>
      );

    default:
      return null;
  }
}

export default function AccountPage() {
  const router = useRouter();

  const [user, setUser] = useState<UserInfo>({
    firstName: "",
    lastName: "",
    email: "",
  });

  const [avatarUrl, setAvatarUrl] = useState("/images/foto-perfil.jpg");

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadAccount() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login?next=/account");
        return;
      }

      const storedUser = localStorage.getItem("user");
      const savedAvatar = localStorage.getItem("avatarUrl");

      if (!cancelled) {
        setAvatarUrl(savedAvatar || "/images/foto-perfil.jpg");
      }

      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);

          if (!cancelled) {
            setUser({
              firstName: parsedUser.firstName || "",
              lastName: parsedUser.lastName || "",
              email: parsedUser.email || "",
            });
          }
        } catch {
          localStorage.removeItem("user");
        }
      }

      try {
        const response = await fetch(`${API}/api/orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.dispatchEvent(new Event("auth-change"));
          router.replace("/login?next=/account");
          return;
        }

        if (!response.ok) {
          throw new Error("No pudimos cargar tu información.");
        }

        const data: Order[] = await response.json();

        if (!cancelled) {
          setOrders(data);
        }
      } catch {
        if (!cancelled) {
          setError("No pudimos cargar el resumen de tus compras.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAccount();

    return () => {
      cancelled = true;
    };
  }, [router]);

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.dispatchEvent(new Event("auth-change"));
    router.replace("/login");
  }

  const firstName = user.firstName || "Skater";

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      <FloatingNav navItems={navItems} />

      <div className="mx-auto max-w-6xl px-5 pb-24 pt-32 md:px-8">
        {/* HEADER */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <p className="mb-2 text-[10px] uppercase tracking-[4px] text-[#FF3B30]">
            Curb Co.
          </p>

          <h1 className="font-[var(--font-bebas)] text-5xl uppercase tracking-wide md:text-6xl">
            Mi perfil<span className="text-[#FF3B30]">.</span>
          </h1>

          <p className="mt-2 text-sm text-white/40">
            Administra tu cuenta y personaliza tu experiencia.
          </p>
        </motion.div>

        {/* USER CARD */}

        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mb-6 border border-white/[0.07] bg-[#111] p-6 md:p-8"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
<div className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-full border border-[#FF3B30]/40">              <Image
                src={avatarUrl}
                alt="Foto de perfil"
                fill
                unoptimized
                sizes="88px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="mb-1 text-[9px] uppercase tracking-[3px] text-white/30">
                Bienvenido de nuevo
              </p>

              <h2 className="text-2xl font-medium uppercase tracking-wide">
                Hola, {firstName}.
              </h2>

              <p className="mt-1 truncate text-xs text-white/40">
                {user.email || "Gestiona tu cuenta CURB-CO"}
              </p>
            </div>

            <Link
              href="/account/profile"
              className="inline-flex items-center justify-center gap-3 border border-white/10 px-5 py-3 text-[10px] uppercase tracking-[2px] text-white/70 transition-all hover:border-[#FF3B30] hover:text-[#FF3B30]"
            >
              Editar perfil
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
        </motion.section>

        {/* STATISTICS */}

        <div className="mb-10 grid grid-cols-3 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="border border-white/[0.07] bg-[#111] p-4 md:p-6"
          >
            <Icon name="package" className="mb-4 text-[#FF3B30]" />

            <p className="text-2xl font-semibold md:text-3xl">
              {loading || error
                ? "—"
                : orders.length.toString().padStart(2, "0")}
            </p>

            <p className="mt-1 text-[9px] uppercase tracking-widest text-white/40 md:text-[10px]">
              Pedidos
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="border border-white/[0.07] bg-[#111] p-4 md:p-6"
          >
            <Icon name="heart" className="mb-4 text-[#FF3B30]" />

            <p className="text-2xl font-semibold md:text-3xl">—</p>

            <p className="mt-1 text-[9px] uppercase tracking-widest text-white/40 md:text-[10px]">
              Favoritos
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24 }}
            className="border border-white/[0.07] bg-[#111] p-4 md:p-6"
          >
            <Icon name="ticket" className="mb-4 text-[#FF3B30]" />

            <p className="text-2xl font-semibold md:text-3xl">—</p>

            <p className="mt-1 text-[9px] uppercase tracking-widest text-white/40 md:text-[10px]">
              Cupones
            </p>
          </motion.div>
        </div>

        {/* ACCOUNT SECTIONS */}

        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mb-10"
        >
          <div className="mb-5">
            <p className="text-[10px] uppercase tracking-[3px] text-[#FF3B30]">
              Personalización
            </p>

            <h2 className="mt-1 text-xl font-medium uppercase tracking-wider">
              Mi cuenta
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {accountSections.map((section, index) => (
              <motion.div
                key={section.href}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28 + index * 0.05 }}
              >
                <Link
                  href={section.available ? section.href : "/account"}
                  aria-disabled={!section.available}
                  onClick={(event) => {
                    if (!section.available) event.preventDefault();
                  }}
                  className={`group flex items-center gap-4 border border-white/[0.07] bg-[#111] p-5 transition-all ${
                    section.available
                      ? "hover:border-[#FF3B30]/40 hover:bg-[#151515]"
                      : "cursor-not-allowed opacity-60"
                  }`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#FF3B30]/10 text-[#FF3B30]">
                    <Icon name={section.icon} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-white">
                      {section.title}
                    </h3>

                    <p className="mt-1 text-[10px] text-white/40">
                      {section.description}
                    </p>
                  </div>

                  {!section.available ? (
                    <span className="text-[8px] uppercase tracking-widest text-white/30">
                      Próximamente
                    </span>
                  ) : (
                    <Icon
                      name="arrow"
                      className="text-white/30 transition-all group-hover:translate-x-1 group-hover:text-[#FF3B30]"
                    />
                  )}
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* ORDERS */}

        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-10 border border-white/[0.07] bg-[#111] p-6 md:p-8"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#FF3B30]/10 text-[#FF3B30]">
                <Icon name="package" className="h-6 w-6" />
              </div>

              <div>
                <p className="text-[9px] uppercase tracking-[3px] text-[#FF3B30]">
                  Tu actividad
                </p>

                <h2 className="mt-1 text-lg font-medium uppercase tracking-wider">
                  Mis pedidos
                </h2>

                <p className="mt-1 text-[10px] text-white/40">
                  {loading
                    ? "Consultando tus compras..."
                    : `${orders.length} ${
                        orders.length === 1
                          ? "pedido registrado"
                          : "pedidos registrados"
                      }`}
                </p>
              </div>
            </div>

            <Link
              href="/orders"
              className="inline-flex items-center justify-center gap-3 bg-[#FF3B30] px-6 py-4 text-[10px] uppercase tracking-[2px] text-white transition-colors hover:bg-[#cc2f26]"
            >
              Ver mis pedidos
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>

          {error && (
            <p className="mt-5 border-t border-white/5 pt-4 text-xs text-[#FF3B30]">
              {error}{" "}
              <button
                onClick={() => window.location.reload()}
                className="underline"
              >
                Reintentar
              </button>
            </p>
          )}
        </motion.section>

        {/* LOGOUT */}

        <div className="flex flex-col items-center justify-between gap-5 border-t border-white/[0.07] pt-8 sm:flex-row">
          <Link
            href="/shop"
            className="text-[10px] uppercase tracking-[2px] text-white/40 transition-colors hover:text-white"
          >
            ← Volver a la tienda
          </Link>

          <button
            onClick={logout}
            className="flex items-center gap-3 text-[10px] uppercase tracking-[2px] text-[#FF3B30] transition-colors hover:text-white"
          >
            <Icon name="logout" className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      </div>
    </main>
  );
}
