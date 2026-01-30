"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { ChevronDown, AlertCircle } from "lucide-react";

interface ReasonOption {
  id: string;
  label: string;
}

const reasons: ReasonOption[] = [
  { id: "custom", label: "-- Tulis Manual --" },
  { id: "Stok habis mendadak", label: "Stok habis mendadak" },
  { id: "Toko tutup darurat", label: "Toko tutup darurat" },
  { id: "Pesanan duplikat", label: "Pesanan duplikat" },
  { id: "Alamat tidak dapat dijangkau", label: "Alamat tidak dapat dijangkau" },
];

interface CancellationReasonDropdownProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  showLabel?: boolean;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      when: "beforeChildren",
      staggerChildren: 0.03,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.2,
      ease: "easeOut" as const,
    },
  },
};

export const CancellationReasonDropdown: React.FC<
  CancellationReasonDropdownProps
> = ({ value, onChange, label = "Pilih Alasan Cepat", showLabel = true }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredReason, setHoveredReason] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedReason = reasons.find(
    (r) => r.id === value || r.label === value,
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-2">
        {showLabel && (
          <label className="block text-sm font-medium text-stone-700">
            {label} <span className="text-stone-400">(Opsional)</span>
          </label>
        )}

        <div className="relative" ref={containerRef}>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={`group w-full px-3 py-2.5 flex items-center justify-between rounded-lg border transition-all duration-200 cursor-pointer ${
              isOpen
                ? "border-stone-900 bg-stone-50 shadow-sm ring-2 ring-stone-900/10"
                : "border-stone-300 bg-white hover:border-stone-400 hover:bg-stone-50"
            }`}
            aria-expanded={isOpen}
            aria-haspopup="true"
          >
            <span className="flex items-center gap-2 text-sm flex-1">
              <AlertCircle
                className={`w-4 h-4 transition-colors duration-200 flex-shrink-0 ${
                  isOpen ? "text-stone-900" : "text-stone-400"
                }`}
              />
              <span
                className={`font-medium text-sm truncate ${
                  selectedReason && selectedReason.id !== "custom"
                    ? "text-stone-900"
                    : "text-stone-500"
                }`}
              >
                {selectedReason && selectedReason.id !== "custom"
                  ? selectedReason.label
                  : "-- Tulis Manual --"}
              </span>
            </span>
            <motion.div
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="flex items-center justify-center w-4 h-4 flex-shrink-0 ml-2"
            >
              <ChevronDown className="w-4 h-4 text-stone-400" />
            </motion.div>
          </button>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -8 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  transition: {
                    type: "spring",
                    stiffness: 400,
                    damping: 30,
                    mass: 0.8,
                  },
                }}
                exit={{
                  opacity: 0,
                  scale: 0.95,
                  y: -8,
                  transition: {
                    duration: 0.15,
                    ease: "easeOut",
                  },
                }}
                className="absolute left-0 right-0 top-full mt-2 z-50"
                style={{ transformOrigin: "top center" }}
                onKeyDown={handleKeyDown}
              >
                <motion.div
                  className="w-full rounded-xl border border-stone-200 bg-white p-1 shadow-xl max-h-[220px] overflow-y-auto"
                  style={{
                    transformOrigin: "top",
                    transform: "translateZ(0)",
                    backfaceVisibility: "hidden",
                  }}
                >
                  <motion.div
                    className="py-1 relative"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    {(hoveredReason || selectedReason) && (
                      <motion.div
                        layoutId="reason-hover-highlight"
                        className="absolute inset-x-1 bg-stone-100 rounded-lg"
                        style={{
                          willChange: "transform",
                          transform: "translateZ(0)",
                        }}
                        initial={{ opacity: 0 }}
                        animate={{
                          opacity: 1,
                          y:
                            reasons.findIndex(
                              (r) =>
                                (hoveredReason ||
                                  selectedReason?.id ||
                                  selectedReason?.label) === r.id ||
                                (hoveredReason ||
                                  selectedReason?.id ||
                                  selectedReason?.label) === r.label,
                            ) * 40,
                          height: 40,
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                          type: "spring",
                          bounce: 0.15,
                          duration: 0.4,
                          stiffness: 300,
                          damping: 25,
                        }}
                      />
                    )}
                    {reasons.map((reason) => (
                      <motion.button
                        key={reason.id}
                        type="button"
                        onClick={() => {
                          onChange(reason.id);
                          setIsOpen(false);
                        }}
                        onHoverStart={() => setHoveredReason(reason.id)}
                        onHoverEnd={() => setHoveredReason(null)}
                        className={`relative flex w-full items-center justify-between px-3 py-2.5 text-sm rounded-lg transition-colors duration-150 focus:outline-none cursor-pointer ${
                          selectedReason?.id === reason.id ||
                          selectedReason?.label === reason.label ||
                          hoveredReason === reason.id
                            ? "text-stone-900 font-medium"
                            : "text-stone-600"
                        }`}
                        whileTap={{ scale: 0.98 }}
                        variants={itemVariants}
                      >
                        <span className="text-sm truncate">{reason.label}</span>
                        {(selectedReason?.id === reason.id ||
                          selectedReason?.label === reason.label) && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-2 h-2 rounded-full bg-stone-900 flex-shrink-0"
                          ></motion.div>
                        )}
                      </motion.button>
                    ))}
                  </motion.div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
};
