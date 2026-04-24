import React from "react";
import { motion } from "motion/react";

export const LoadingScreen = () => (
  <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
    <motion.div 
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
      className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"
    />
    <p className="mt-4 text-secondary font-medium animate-pulse">Chargement de LokkalShop...</p>
  </div>
);
