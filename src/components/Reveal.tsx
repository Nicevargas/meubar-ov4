import React from "react";
import { motion } from "motion/react";

interface RevealProps {
  children: React.ReactNode;
  delay?: number; // scale in milliseconds
  duration?: number;
  key?: string | number;
}

export default function Reveal({ children, delay = 0, duration = 0.8 }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration,
        delay: delay / 1000,
        ease: [0.215, 0.61, 0.355, 1], // cinematic cubic-bezier
      }}
    >
      {children}
    </motion.div>
  );
}
