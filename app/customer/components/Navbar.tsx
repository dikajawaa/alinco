"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  /** Optional brand link. If not provided, falls back to # */
  brandLink?: string;
}

export default function Navbar({
  cartCount,
  onOpenCart,
  brandLink,
}: Readonly<NavbarProps>) {
  const [isAtTop, setIsAtTop] = useState(true);

  const handleScroll = useCallback(() => {
    setIsAtTop(window.scrollY < 10);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  /**
   * Resolve brand URL safely for client-side environments.
   * - Prefer explicit prop (recommended)
   * - Fallback to NEXT_PUBLIC env if available
   * - Finally fallback to '#'
   */
  const resolvedBrandLink = useMemo(() => {
    if (brandLink) return brandLink;
    if (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_BRAND_LINK) {
      return process.env.NEXT_PUBLIC_BRAND_LINK;
    }
    return "#";
  }, [brandLink]);

  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-50 px-4 py-4"
      animate={{ opacity: 1 }}
      initial={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="max-w-xl mx-auto flex justify-end">
        <AnimatePresence mode="wait">
          <motion.div
            key={`container-${isAtTop ? "top" : "scroll"}`}
            className={`bg-amber-950/40 backdrop-blur-xl border border-amber-800/20 rounded-full flex items-center shadow-lg shadow-amber-900/30 ${
              isAtTop ? "w-full px-5 py-3" : "w-auto p-2"
            }`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{
              duration: 0.4,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
          >
            <AnimatePresence>
              {isAtTop && (
                <motion.a
                  key="logo"
                  href={resolvedBrandLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center hover:opacity-80 active:scale-95 overflow-hidden flex-1 opacity-100"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: "auto", opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  title="Kunjungi Instagram Alin Coffee"
                >
                  <span className="font-black text-xl tracking-tighter text-white drop-shadow-sm whitespace-nowrap">
                    JUMA.<span className="text-amber-400">COFFE</span>
                  </span>
                </motion.a>
              )}
            </AnimatePresence>

            <motion.button
              key="cart"
              onClick={onOpenCart}
              className={`relative rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer active:scale-95 shrink-0 ${
                isAtTop ? "p-2.5" : "p-3"
              }`}
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <ShoppingBag size={isAtTop ? 20 : 22} />
              {cartCount > 0 && (
                <motion.span
                  className={`absolute bg-amber-500 rounded-full border-2 border-amber-950 ${
                    isAtTop
                      ? "top-1 right-1 w-2.5 h-2.5"
                      : "top-0 right-0 w-5 h-5 flex items-center justify-center text-[10px] font-bold text-white"
                  }`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  {!isAtTop && cartCount}
                </motion.span>
              )}
            </motion.button>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.nav>
  );
}
