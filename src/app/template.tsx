"use client";

import React from "react";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { PANEL_TRANSITION } from "@/components/motion/MotionPrimitives";

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={PANEL_TRANSITION}
      className="flex-1 flex flex-col"
    >
      {children}
    </motion.div>
  );
}
