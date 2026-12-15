"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { FloatingNav } from "@/components/ui/floating-navbar";
import { navItems } from "@/lib/nav";

const API = "http://localhost:8081";

type OrderItem = {
  id: number;
  productId: number;
  title: string;
  image: string | null;
  unitPriceCents: number;
  quantity: number;
  subtotalCents: number;
};

type Order = {
  id: number;
  reference: string;
  status: string;
  totalCents: number;
  createdAt: string;
  recipientName: string | null;
  phone: string | null;
  addressLine: string | null;
  neighborhood: string | null;
  additionalInfo: string | null;
  city: string | null;
  department: string | null;
  postalCode: string | null;
  items: OrderItem[];
};

function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("es-CO", {
    dateStyle: "long",
    timeStyle: "short",
  });
}

function getStatus(status: string) {
  switch (status) {
    case "PAID":
      return {
        label: "Pagado",
        color: "text-emerald-400 border-emerald-400/20 bg-emerald-400/5",
        description: "Tu pago fue procesado correctamente.",
      };
    case "REJECTED":
      return {
        label: "Rechazado",
        color: "text-[#FF3B30] border-[#FF3B30]/20 bg-[#FF3B30]/5",
        description: "El pago de este pedido fue rechazado.",
      };
    case "PENDING":
      return {
        label: "Pendiente",
        color: "text-amber-400 border-amber-400/20 bg-amber-400/5",
        description: "Este pedido todavía está pendiente de pago.",
      };
    default:
      return {
        label: status,
        color: "text-white/50 border-white/10 bg-white/5",
        description: "Estado actual de tu pedido.",
      };
  }
}

export default function OrderDetailPage() {
  const { reference } = useParams<{ reference: string }>();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadOrder() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login?next=/orders/" + reference);
        return;
      }

      try {
        const response = await fetch(
          `${API}/api/orders/${encodeURIComponent(reference)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          },
        );

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.dispatchEvent(new Event("auth-change"));
          router.replace("/login?next=/orders/" + reference);
          return;
        }

        if (!response.ok) {
          throw new Error("No encontramos este pedido.");
        }

        const data: Order = await response.json();

        if (!cancelled) {
          setOrder(data);
        }
      } catch {
        if (!cancelled) {
          setError(
            "No pudimos encontrar este pedido o conectar con el servidor.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadOrder();

    return () => {
      cancelled = true;
    };
  }, [reference, router]);

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      <FloatingNav navItems={navItems} />

      <div className="mx-auto max-w-4xl px-6 pb-20 pt-32">
        <div className="mb-10">
          <p className="mb-2 text-[10px] uppercase tracking-[3px] text-[#FF3B30]">
            Curb Co.
          </p>

          <h1 className="text-4xl uppercase tracking-widest text-white md:text-5xl">
            Detalle del pedido
          </h1>

          <p className="mt-4 text-sm text-white/40">
            Consulta toda la información de tu compra.
          </p>
        </div>

        {loading ? (
          <div className="py-24 text-center text-xs uppercase tracking-[3px] text-white/40">
            Cargando pedido...
          </div>
        ) : error ? (
          <div className="border border-[#FF3B30]/20 bg-[#111] p-8 text-center">
            <p className="text-sm text-[#FF3B30]">{error}</p>

            <Link
              href="/orders"
              className="mt-6 inline-block text-xs uppercase tracking-widest text-white hover:text-[#FF3B30]"
            >
              Volver a mis pedidos
            </Link>
          </div>
        ) : order ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            {/* Estado y referencia */}
            <section className="border border-white/5 bg-[#111] p-6 md:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="mb-2 text-[9px] uppercase tracking-[2px] text-white/30">
                    Referencia del pedido
                  </p>

                  <p className="break-all text-sm tracking-wider text-white">
                    {order.reference}
                  </p>

                  <p className="mt-3 text-xs text-white/40">
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <span
                  className={`w-fit border px-4 py-2 text-[10px] uppercase tracking-widest ${getStatus(order.status).color}`}
                >
                  {getStatus(order.status).label}
                </span>
              </div>

              <div className="mt-6 border-t border-white/5 pt-5">
                <p className="text-sm text-white/70">
                  {getStatus(order.status).description}
                </p>
              </div>
            </section>

            {/* Productos */}
            {/* Productos */}
            <section className="border border-white/5 bg-[#111] p-6 md:p-8">
              <h2 className="mb-7 text-xs uppercase tracking-[2px] text-white">
                Productos comprados
              </h2>

              <div className="space-y-6">
                {order.items?.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 border-b border-white/5 pb-6 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      {/* Imagen */}
                      <div className="h-24 w-24 shrink-0 overflow-hidden border border-white/10 bg-[#1a1a1a]">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[9px] uppercase tracking-widest text-white/20">
                            Sin imagen
                          </div>
                        )}
                      </div>

                      {/* Información */}
                      <div className="min-w-0">
                        <p className="text-sm text-white">{item.title}</p>

                        <p className="mt-2 text-xs text-white/40">
                          Cantidad: {item.quantity}
                        </p>

                        <p className="mt-1 text-xs text-white/40">
                          Precio unitario: {formatPrice(item.unitPriceCents)}
                        </p>
                      </div>
                    </div>

                    <p className="pl-28 text-sm font-medium text-white sm:pl-0 sm:text-right">
                      {formatPrice(item.subtotalCents)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-6">
                <p className="text-xs uppercase tracking-[2px] text-white/40">
                  Total del pedido
                </p>

                <p className="text-2xl font-medium text-white">
                  {formatPrice(order.totalCents)}
                </p>
              </div>
            </section>

            {/* Dirección */}
            <section className="border border-white/5 bg-[#111] p-6 md:p-8">
              <h2 className="mb-6 text-xs uppercase tracking-[2px] text-white">
                Dirección de entrega
              </h2>

              {order.addressLine || order.city || order.department ? (
                <div className="space-y-2 text-xs text-white/50">
                  {order.recipientName && (
                    <p className="text-sm text-white">{order.recipientName}</p>
                  )}

                  {order.phone && <p>{order.phone}</p>}

                  {order.addressLine && <p>{order.addressLine}</p>}

                  {order.neighborhood && <p>Barrio: {order.neighborhood}</p>}

                  {order.additionalInfo && (
                    <p>Información adicional: {order.additionalInfo}</p>
                  )}

                  <p>
                    {[order.city, order.department].filter(Boolean).join(", ")}
                    {order.postalCode ? ` · ${order.postalCode}` : ""}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-white/30">
                  Este pedido no tiene información histórica de entrega.
                </p>
              )}
            </section>

            {/* Acciones */}
            <div className="flex flex-col gap-3 pt-3 sm:flex-row">
              {order.status === "PENDING" && (
                <Link
                  href={`/checkout/${order.reference}`}
                  className="flex-1 bg-[#FF3B30] px-6 py-4 text-center text-[10px] uppercase tracking-[2px] text-white transition-colors hover:bg-[#cc2f26]"
                >
                  Continuar con el pago
                </Link>
              )}

              <Link
                href="/orders"
                className="flex-1 border border-white/10 px-6 py-4 text-center text-[10px] uppercase tracking-[2px] text-white/60 transition-colors hover:border-white/30 hover:text-white"
              >
                Volver a mis pedidos
              </Link>
            </div>
          </motion.div>
        ) : null}
      </div>
    </main>
  );
}
