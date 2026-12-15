
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { FloatingNav } from "@/components/ui/floating-navbar";
import { navItems } from "@/lib/nav";
import { useCartStore } from "@/store/cartStore";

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
  label: "Casa",
  recipientName: "",
  phone: "",
  addressLine: "",
  neighborhood: "",
  additionalInfo: "",
  city: "Medellín",
  department: "Antioquia",
  postalCode: "",
};

const inputClass =
  "w-full bg-[#0a0a0a] border border-white/10 px-4 py-3 text-sm text-white outline-none focus:border-[#FF3B30] transition-colors placeholder:text-white/20";

export default function CheckoutPage() {
  const router = useRouter();

  const items = useCartStore((state) => state.items);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [form, setForm] = useState<AddressForm>(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const total = items.reduce((sum, item) => {
    const price = Number(item.price.replace(/[^\d]/g, ""));
    return sum + price * item.quantity;
  }, 0);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login?next=/checkout");
      return;
    }

    if (items.length === 0) {
      router.replace("/cart");
      return;
    }

    fetch(API + "/api/addresses", {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
    })
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.dispatchEvent(new Event("auth-change"));
          router.replace("/login?next=/checkout");
          throw new Error("Sesión expirada.");
        }

        if (!res.ok) throw new Error("No se pudieron cargar las direcciones.");

        return res.json();
      })
      .then((data: Address[]) => {
        setAddresses(data);

        const defaultAddress = data.find((address) => address.isDefault);

        if (defaultAddress) {
          setSelectedAddress(defaultAddress.id);
        } else if (data.length > 0) {
          setSelectedAddress(data[0].id);
        }

        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Error al cargar las direcciones.");
        setLoading(false);
      });
  }, [router, items.length]);

  const updateForm = (field: keyof AddressForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const saveAddress = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login?next=/checkout");
      return;
    }

    setSavingAddress(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(API + "/api/addresses", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "No se pudo guardar la dirección.");
      }

      setAddresses((prev) => [data, ...prev]);
      setSelectedAddress(data.id);
      setForm(emptyForm);
      setShowForm(false);
      setSuccess("Dirección guardada correctamente.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar la dirección."
      );
    } finally {
      setSavingAddress(false);
    }
  };

  const createOrder = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login?next=/checkout");
      return;
    }

    if (!selectedAddress) {
      setError("Selecciona una dirección de entrega.");
      return;
    }

    if (items.length === 0) {
      router.push("/cart");
      return;
    }

    setCreatingOrder(true);
    setError("");

    try {
      const res = await fetch(API + "/api/orders", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          addressId: selectedAddress,
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "No se pudo crear el pedido.");
      }

      router.push("/checkout/" + data.reference);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo crear el pedido."
      );
      setCreatingOrder(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      <FloatingNav navItems={navItems} />

      <div className="max-w-6xl mx-auto px-6 pt-32 pb-24">
        <div className="mb-12">
          <p className="text-[#FF3B30] text-[10px] tracking-[3px] uppercase mb-3">
            Curb Co. / Checkout
          </p>

          <h1 className="text-white text-4xl md:text-5xl tracking-widest uppercase">
            Finalizar compra
          </h1>

          <p className="text-white/30 text-xs mt-4 tracking-wide">
            Selecciona dónde quieres recibir tu pedido.
          </p>
        </div>

        {loading ? (
          <p className="text-white/30 text-xs tracking-[2px] uppercase">
            Cargando checkout...
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-12">
            <section>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-[#FF3B30] text-[10px] tracking-[2px] uppercase mb-2">
                    Paso 01
                  </p>
                  <h2 className="text-white text-xl tracking-widest uppercase">
                    Dirección de entrega
                  </h2>
                </div>

                <Link
                  href="/account/addresses"
                  className="text-white/40 text-[10px] tracking-widest uppercase hover:text-[#FF3B30] transition-colors"
                >
                  Administrar
                </Link>
              </div>

              {addresses.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {addresses.map((address) => (
                    <button
                      key={address.id}
                      type="button"
                      onClick={() => setSelectedAddress(address.id)}
                      className={`w-full text-left p-5 border transition-all ${
                        selectedAddress === address.id
                          ? "border-[#FF3B30] bg-[#FF3B30]/5"
                          : "border-white/10 bg-[#111] hover:border-white/30"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <div className="flex items-center gap-3 mb-3 flex-wrap">
                            <span className="text-white text-sm uppercase tracking-widest">
                              {address.label}
                            </span>

                            {address.isDefault && (
                              <span className="text-[9px] text-[#FF3B30] border border-[#FF3B30]/30 px-2 py-1 uppercase tracking-widest">
                                Predeterminada
                              </span>
                            )}
                          </div>

                          <p className="text-white/80 text-sm mb-1">
                            {address.recipientName}
                          </p>

                          <p className="text-white/40 text-xs leading-6">
                            {address.addressLine}
                            {address.additionalInfo
                              ? `, ${address.additionalInfo}`
                              : ""}
                            <br />
                            {address.neighborhood}, {address.city},{" "}
                            {address.department}
                          </p>

                          <p className="text-white/30 text-xs mt-2">
                            {address.phone}
                          </p>
                        </div>

                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                            selectedAddress === address.id
                              ? "border-[#FF3B30]"
                              : "border-white/20"
                          }`}
                        >
                          {selectedAddress === address.id && (
                            <div className="w-2.5 h-2.5 rounded-full bg-[#FF3B30]" />
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="border border-white/10 bg-[#111] p-8 text-center">
                  <p className="text-white/60 text-sm mb-2">
                    Todavía no tienes direcciones guardadas.
                  </p>
                  <p className="text-white/30 text-xs">
                    Agrega una dirección para continuar con tu compra.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowForm((prev) => !prev);
                  setError("");
                }}
                className="mt-5 text-[#FF3B30] text-[10px] tracking-[2px] uppercase hover:text-white transition-colors"
              >
                {showForm ? "− Cancelar" : "+ Agregar nueva dirección"}
              </button>

              {showForm && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  onSubmit={saveAddress}
                  className="mt-6 bg-[#111] border border-white/10 p-6 space-y-5"
                >
                  <h3 className="text-white text-sm tracking-widest uppercase">
                    Nueva dirección
                  </h3>

                  <div>
                    <label className="text-white/40 text-[10px] uppercase tracking-widest block mb-2">
                      Nombre de la dirección
                    </label>
                    <select
                      value={form.label}
                      onChange={(e) => updateForm("label", e.target.value)}
                      className={inputClass}
                    >
                      <option value="Casa">Casa</option>
                      <option value="Trabajo">Trabajo</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-white/40 text-[10px] uppercase tracking-widest block mb-2">
                      Nombre del destinatario
                    </label>
                    <input
                      required
                      maxLength={120}
                      value={form.recipientName}
                      onChange={(e) =>
                        updateForm("recipientName", e.target.value)
                      }
                      placeholder="Nombre completo"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-white/40 text-[10px] uppercase tracking-widest block mb-2">
                      Teléfono
                    </label>
                    <input
                      required
                      maxLength={30}
                      value={form.phone}
                      onChange={(e) => updateForm("phone", e.target.value)}
                      placeholder="Número de contacto"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-white/40 text-[10px] uppercase tracking-widest block mb-2">
                      Dirección
                    </label>
                    <input
                      required
                      maxLength={255}
                      value={form.addressLine}
                      onChange={(e) =>
                        updateForm("addressLine", e.target.value)
                      }
                      placeholder="Calle, carrera, número..."
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-white/40 text-[10px] uppercase tracking-widest block mb-2">
                      Barrio
                    </label>
                    <input
                      required
                      maxLength={120}
                      value={form.neighborhood}
                      onChange={(e) =>
                        updateForm("neighborhood", e.target.value)
                      }
                      placeholder="Barrio"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-white/40 text-[10px] uppercase tracking-widest block mb-2">
                      Información adicional (opcional)
                    </label>
                    <input
                      maxLength={255}
                      value={form.additionalInfo}
                      onChange={(e) =>
                        updateForm("additionalInfo", e.target.value)
                      }
                      placeholder="Apartamento, interior, referencia..."
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-white/40 text-[10px] uppercase tracking-widest block mb-2">
                        Ciudad
                      </label>
                      <input
                        required
                        maxLength={100}
                        value={form.city}
                        onChange={(e) => updateForm("city", e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="text-white/40 text-[10px] uppercase tracking-widest block mb-2">
                        Departamento
                      </label>
                      <input
                        required
                        maxLength={100}
                        value={form.department}
                        onChange={(e) =>
                          updateForm("department", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-white/40 text-[10px] uppercase tracking-widest block mb-2">
                      Código postal (opcional)
                    </label>
                    <input
                      maxLength={20}
                      value={form.postalCode}
                      onChange={(e) =>
                        updateForm("postalCode", e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingAddress}
                    className="w-full bg-[#FF3B30] text-white py-4 text-[10px] tracking-[2px] uppercase hover:bg-[#cc2f26] transition-colors disabled:opacity-50"
                  >
                    {savingAddress ? "Guardando..." : "Guardar dirección"}
                  </button>
                </motion.form>
              )}

              {success && (
                <p className="text-green-500 text-xs mt-4">{success}</p>
              )}
            </section>

            <aside>
              <div className="bg-[#111] border border-white/10 p-6 sticky top-28">
                <p className="text-[#FF3B30] text-[10px] tracking-[2px] uppercase mb-3">
                  Paso 02
                </p>

                <h2 className="text-white text-xl tracking-widest uppercase mb-8">
                  Tu pedido
                </h2>

                <div className="space-y-5 mb-8">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-4 border-b border-white/5 pb-4"
                    >
                      <div>
                        <p className="text-white text-xs">{item.title}</p>
                        <p className="text-white/30 text-[10px] mt-1">
                          Cantidad: {item.quantity}
                        </p>
                      </div>

                      <p className="text-white/70 text-xs whitespace-nowrap">
                        $
                        {(
                          Number(item.price.replace(/[^\d]/g, "")) *
                          item.quantity
                        ).toLocaleString("es-CO")}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center border-t border-white/10 pt-5 mb-8">
                  <span className="text-white/40 text-xs uppercase tracking-widest">
                    Total
                  </span>
                  <span className="text-white text-2xl">
                    ${total.toLocaleString("es-CO")}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={createOrder}
                  disabled={!selectedAddress || creatingOrder || items.length === 0}
                  className="w-full bg-[#FF3B30] text-white py-4 text-[10px] tracking-[2px] uppercase hover:bg-[#cc2f26] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {creatingOrder ? "Creando pedido..." : "Continuar al pago"}
                </button>

                <Link
                  href="/cart"
                  className="block text-center text-white/30 text-[10px] tracking-widest uppercase mt-5 hover:text-white transition-colors"
                >
                  Volver al carrito
                </Link>
              </div>
            </aside>
          </div>
        )}

        {error && (
          <p className="text-[#FF3B30] text-xs mt-6">{error}</p>
        )}
      </div>
    </main>
  );
}
