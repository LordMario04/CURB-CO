
"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import { useCartStore } from "@/store/cartStore";
import { useState } from "react";
import {
  CardContainer,
  CardBody,
  CardItem,
} from "@/components/ui/3d-card";

export type Product = {
  id?: number;
  title: string;
  brand: string;
  price: string;
  tag?: string;
  image?: string;
};

export const HoverEffect = ({
  items,
  className,
}: {
  items: Product[];
  className?: string;
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const addItem = useCartStore((state) => state.addItem);

  return (
    <div
      className={cn(
        "grid grid-cols-2 md:grid-cols-4 py-6 gap-3",
        className
      )}
    >
      {items.map((item, idx) => (
        <CardContainer
          key={item.id ?? idx}
          containerClassName="py-2 w-full"
          className="w-full"
        >
          <a
            href={"/shop/" + (item.id || idx + 1)}
            className="relative group block h-full w-full cursor-pointer"
            onMouseEnter={() => setHoveredIndex(idx)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <AnimatePresence>
              {hoveredIndex === idx && (
                <motion.span
                  className="absolute inset-0 h-full w-full bg-[#FF3B30]/10 block rounded-sm"
                  layoutId="hoverBackground"
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: 1,
                    transition: { duration: 0.15 },
                  }}
                  exit={{
                    opacity: 0,
                    transition: { duration: 0.15, delay: 0.2 },
                  }}
                />
              )}
            </AnimatePresence>

            <CardBody className="h-full w-full">
              <CardItem
                translateZ={40}
                className="relative h-full w-full overflow-hidden rounded-sm bg-[#111] border border-white/5 group-hover:border-[#FF3B30]/30 transition-colors"
              >
                {/* Imagen */}
                <div className="relative w-full h-64 overflow-hidden flex items-center justify-center bg-[#1a1a1a]">
                  {item.tag && (
                    <span className="absolute top-2 left-2 z-30 bg-[#FF3B30] text-white text-[9px] tracking-[1px] uppercase px-2 py-1">
                      {item.tag}
                    </span>
                  )}

                  {item.image ? (
                    <CardItem
                      as="img"
                      translateZ={60}
                      src={item.image}
                      alt={item.title}
                      className="absolute inset-0 w-full h-full object-cover object-center opacity-80 group-hover:opacity-100 transition-all duration-300"
                    />
                  ) : (
                    <span className="text-white/10 text-5xl font-bold tracking-widest uppercase">
                      {item.brand.slice(0, 2)}
                    </span>
                  )}

                  {/* Overlay centrado */}
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <CardItem
                      translateZ={80}
                      className="text-white text-[10px] tracking-[3px] uppercase border border-white/50 px-4 py-2"
                    >
                      Ver producto
                    </CardItem>
                  </div>
                </div>

                {/* Información */}
                <CardItem
                  translateZ={35}
                  className="p-4 w-full"
                >
                  <p className="text-white/30 text-[9px] tracking-[2px] uppercase mb-1">
                    {item.brand}
                  </p>

                  <h4 className="text-white text-sm tracking-wide mb-3">
                    {item.title}
                  </h4>

                  <div className="flex items-center justify-between">
                    <span className="text-[#FF3B30] text-sm font-medium">
                      {item.price}
                    </span>

                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        addItem({
                          id: item.id || idx + 1,
                          brand: item.brand,
                          title: item.title,
                          price: item.price,
                        });
                      }}
                      className="text-[9px] tracking-[1px] uppercase text-white/40 border border-white/10 px-2 py-1 hover:border-[#FF3B30] hover:text-[#FF3B30] transition-colors"
                    >
                      + Add
                    </button>
                  </div>
                </CardItem>
              </CardItem>
            </CardBody>
          </a>
        </CardContainer>
      ))}
    </div>
  );
};
