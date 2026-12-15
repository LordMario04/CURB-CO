
"use client";

import { FloatingNav } from "@/components/ui/floating-navbar";
import { InfiniteMovingCards } from "@/components/ui/infinite-moving-cards";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { Button as MovingBorderButton } from "@/components/ui/moving-border";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import type { Product } from "@/components/ui/card-hover-effect";
import { motion } from "motion/react";
import Link from "next/link";
import { navItems } from "@/lib/nav";
import { useEffect, useState } from "react";
import { Spotlight } from "@/components/ui/spotlight";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { StickyScroll } from "@/components/ui/sticky-scroll-reveal";

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([]);

  useEffect(() => {
    fetch("http://localhost:8081/api/products")
      .then((res) => res.json())
      .then((data) => setFeatured(data.slice(0, 4)))
      .catch(() => setFeatured([]));
  }, []);

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      <FloatingNav navItems={navItems} />

      {/* Hero con video, Spotlight y Background Beams */}
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0a0a0a]">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/video/skate.mp4" type="video/mp4" />
        </video>

        <div className="absolute inset-0 bg-black/50 z-[1]" />

        <Spotlight
          className="top-[-15%] left-[5%] md:left-[15%] md:top-[-25%] h-[150%] w-[120%] opacity-70"
          fill="#FF3B30"
        />

        <BackgroundBeams className="z-[2] opacity-40" />

        <div className="relative z-10 flex flex-col items-center gap-6 text-center px-6">
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: "easeInOut" }}
            className="text-7xl md:text-9xl font-bold tracking-widest text-white uppercase"
          >
            CURB CO.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8, ease: "easeInOut" }}
            className="text-[#FF3B30] tracking-[6px] uppercase text-sm"
          >
            From the Curb Up.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8, ease: "easeInOut" }}
            className="flex flex-col sm:flex-row gap-4 mt-4"
          >
            <Link
              href="/shop"
              className="bg-[#FF3B30] text-white px-10 py-3 text-xs tracking-[2px] uppercase hover:bg-[#cc2f26] transition-colors"
            >
              Ver colección
            </Link>

            <Link
              href="/new"
              className="border border-white/40 text-white px-10 py-3 text-xs tracking-[2px] uppercase hover:border-white transition-colors"
            >
              New drops
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Barra de marcas */}
      <div className="w-full border-y border-white/5 py-6 bg-[#0a0a0a]">
        <InfiniteMovingCards
          items={[
            { name: "Thrasher" },
            { name: "Santa Cruz" },
            { name: "Vans" },
            { name: "Independent" },
            { name: "Volcom" },
            { name: "DC Shoes" },
            { name: "HUF" },
            { name: "Brixton" },
          ]}
          speed="normal"
        />
      </div>

      {/* Productos más vendidos */}
      <section className="w-full max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="text-white text-2xl tracking-[4px] uppercase">
            Más vendidos
          </h2>
          <Link
            href="/shop"
            className="text-[#FF3B30] text-xs tracking-[2px] uppercase hover:underline"
          >
            Ver todo →
          </Link>
        </div>

        <HoverEffect items={featured} />
      </section>

      {/* Categorías */}
      <section className="w-full max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="text-white text-2xl tracking-[4px] uppercase">
            Categorías
          </h2>
        </div>

        <BentoGrid>
          <BentoGridItem title="Ropa" count="120" image="/images/ropa.jpg" />
          <BentoGridItem title="Zapatillas" count="85" image="/images/zapatillas.jpg" />
          <BentoGridItem title="Accesorios" count="64" image="/images/accesorios.jpg" />
          <BentoGridItem title="Skate Gear" count="43" image="/images/skate-gear.jpg" />
        </BentoGrid>
      </section>

      {/* Sobre nosotros - Sticky Scroll Reveal */}
      <section className="relative w-full py-28 overflow-hidden bg-gradient-to-b from-[#171717] via-[#202020] to-[#111111] border-y border-[#FF3B30]/20">
        {/* Iluminación ambiental */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(255,59,48,0.07),transparent_65%)]" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 mb-12">
          <span className="text-[#FF3B30] text-[10px] tracking-[4px] uppercase">
            Nuestra identidad
          </span>

          <h2 className="text-white text-3xl md:text-5xl tracking-[4px] uppercase mt-4">
            Más que una forma de vestir.
          </h2>

          <p className="text-white/50 text-sm mt-4 max-w-xl leading-relaxed">
            Una cultura, una comunidad y una forma diferente de entender la calle.
          </p>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <StickyScroll
            content={[
              {
                title: "Nacidos en la calle.",
                description:
                  "CURB CO. nace de la cultura skate, de las calles que nos inspiran y de quienes encuentran en una tabla mucho más que un deporte.",
                content: (
                  <div className="h-full w-full flex items-center justify-center bg-[#222222] border border-[#FF3B30]/20">
                    <img
                      src="/images/skatepark.jfif"
                      alt="Cultura skate"
                      className="h-full w-full object-cover brightness-110 saturate-125 contrast-110"
                    />
                  </div>
                ),
              },
              {
                title: "Nuestra identidad.",
                description:
                  "Creemos en el estilo sin reglas. Seleccionamos ropa, zapatillas y accesorios para quienes construyen su propia identidad sin pedir permiso.",
                content: (
                  <div className="h-full w-full flex items-center justify-center bg-[#222222] border border-[#FF3B30]/20">
                    <img
                      src="/images/skateboarder.jpeg"
                      alt="Estilo urbano CURB CO."
                      className="h-full w-full object-cover brightness-110 saturate-125 contrast-110"
                    />
                  </div>
                ),
              },
              {
                title: "From the Curb Up.",
                description:
                  "No importa de dónde empiezas. Lo importante es tu actitud, tu camino y lo que construyes desde la calle. Esto es CURB CO.",
                content: (
                  <div className="h-full w-full flex items-center justify-center bg-[#222222] border border-[#FF3B30]/20">
                    <img
                      src="/images/skateboarder2.avif"
                      alt="Estilo streetwear"
                      className="h-full w-full object-cover brightness-110 saturate-125 contrast-110"
                    />
                  </div>
                ),
              },
            ]}
            contentClassName="border border-white/10"
          />
        </div>
      </section>

      {/* Banner de oferta */}
      <section className="w-full max-w-6xl mx-auto px-6 py-8 mb-16">
        <div className="relative bg-[#111] border border-white/5 rounded-sm p-10 flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden">
          <span className="absolute right-0 top-0 text-[120px] font-bold text-white/[0.02] leading-none select-none pointer-events-none">
            30%
          </span>

          <div className="flex flex-col gap-2 z-10">
            <span className="text-[#FF3B30] text-[10px] tracking-[3px] uppercase">
              Oferta limitada
            </span>

            <h3 className="text-white text-2xl font-bold tracking-wide">
              30% off línea Thrasher
            </h3>

            <p className="text-white/30 text-xs tracking-[1px]">
              Solo este fin de semana · Envío gratis desde $80.000
            </p>
          </div>

          <Link href="/sale">
            <MovingBorderButton
              borderRadius="0px"
              borderClassName="bg-[radial-gradient(#FF3B30_40%,transparent_60%)]"
              className="bg-[#0a0a0a] border-[#FF3B30]/20 text-white text-xs tracking-[2px] uppercase"
              containerClassName="w-48 h-12"
            >
              Ver oferta
            </MovingBorderButton>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-white/5 bg-[#0a0a0a] py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12">
          <div className="col-span-2 md:col-span-1 flex flex-col gap-4">
            <span className="text-white text-lg font-bold tracking-[4px] uppercase">
              CURB CO.
            </span>

            <p className="text-white/20 text-xs tracking-[1px] leading-relaxed">
              From the Curb Up. Ropa y accesorios de skate desde Medellín.
            </p>

            <span className="text-[#FF3B30] text-[10px] tracking-[2px] uppercase">
              Built for the Streets.
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <span className="text-white text-[10px] tracking-[3px] uppercase">
              Shop
            </span>

            {[
              { label: "Ropa", href: "/shop" },
              { label: "Zapatillas", href: "/shop" },
              { label: "Accesorios", href: "/shop" },
              { label: "Skate Gear", href: "/shop" },
              { label: "Sale", href: "/sale" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-white/30 text-xs tracking-[1px] hover:text-[#FF3B30] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-4">
            <span className="text-white text-[10px] tracking-[3px] uppercase">
              Marcas
            </span>

            {["Thrasher", "Vans", "Santa Cruz", "Volcom", "HUF"].map((item) => (
              <Link
                key={item}
                href="/brands"
                className="text-white/30 text-xs tracking-[1px] hover:text-[#FF3B30] transition-colors"
              >
                {item}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-4">
            <span className="text-white text-[10px] tracking-[3px] uppercase">
              Info
            </span>

            {[
              { label: "Sobre nosotros", href: "#" },
              { label: "Envíos", href: "#" },
              { label: "Devoluciones", href: "#" },
              { label: "Contacto", href: "#" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-white/30 text-xs tracking-[1px] hover:text-[#FF3B30] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="max-w-6xl mx-auto mt-16 pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-white/20 text-[10px] tracking-[1px]">
            © 2026 CURB CO. — Medellín, Colombia
          </span>

          <div className="flex gap-6">
            {["Instagram", "TikTok", "Pinterest"].map((social) => (
              <Link
                key={social}
                href="#"
                className="text-white/20 text-[10px] tracking-[2px] uppercase hover:text-[#FF3B30] transition-colors"
              >
                {social}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </main>
  );
}
