
"use client";

import React, { useRef, useState } from "react";
import { useMotionValueEvent, useScroll, motion } from "motion/react";
import { cn } from "@/lib/utils";

export const StickyScroll = ({
  content,
  contentClassName,
}: {
  content: {
    title: string;
    description: string;
    content?: React.ReactNode | any;
  }[];
  contentClassName?: string;
}) => {
  const [activeCard, setActiveCard] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const cardLength = content.length;

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const index = Math.min(
      cardLength - 1,
      Math.floor(latest * cardLength),
    );

    setActiveCard(index);
  });

  const backgroundColors = ["#0a0a0a", "#111111", "#0a0a0a"];

  const linearGradients = [
    "linear-gradient(to bottom right, #FF3B30, #991B1B)",
    "linear-gradient(to bottom right, #7f1d1d, #0a0a0a)",
    "linear-gradient(to bottom right, #FF6B63, #450a0a)",
  ];

  const positions = ["start", "center", "end"];

  return (
    <motion.div
      ref={ref}
      animate={{
        backgroundColor:
          backgroundColors[activeCard % backgroundColors.length],
      }}
      className="relative grid grid-cols-1 lg:grid-cols-2 gap-10 p-6 md:p-10"
    >
      {/* Textos */}
      <div className="relative">
        {content.map((item, index) => (
          <div
            key={item.title + index}
            className="min-h-[32rem] flex flex-col justify-center py-16"
          >
            <motion.h2
              animate={{
                opacity: activeCard === index ? 1 : 0.3,
              }}
              transition={{ duration: 0.3 }}
              className="text-2xl font-bold text-slate-100"
            >
              {item.title}
            </motion.h2>

            <motion.p
              animate={{
                opacity: activeCard === index ? 1 : 0.3,
              }}
              transition={{ duration: 0.3 }}
              className="text-lg mt-10 max-w-sm text-white/50 leading-relaxed"
            >
              {item.description}
            </motion.p>
          </div>
        ))}
      </div>

      {/* Imágenes sincronizadas con cada texto */}
      <div className="hidden lg:flex flex-col justify-between py-16">
        {content.map((item, index) => (
          <div
            key={item.title + index}
            className={cn(
              "sticky top-24 h-[28rem] w-full max-w-[32rem] mx-auto overflow-hidden rounded-xl border border-[#FF3B30]/20 transition-all duration-500",
              activeCard === index
                ? "opacity-100 scale-100"
                : "opacity-0 scale-95 pointer-events-none",
            )}
            style={{
              background: linearGradients[index % linearGradients.length],
              position: activeCard === index ? "sticky" : "relative",
            }}
          >
            {item.content}
          </div>
        ))}
      </div>
    </motion.div>
  );
};
