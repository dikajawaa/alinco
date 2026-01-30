"use client";

import { usePathname } from "next/navigation";
import {
  Calendar,
  LayoutDashboard,
  Store,
  Truck,
  Coffee,
  Settings,
  MessageCircle,
  LucideIcon,
} from "lucide-react";

interface PageConfig {
  title: string;
  description: string;
  icon: LucideIcon;
  iconColor?: string;
}

// Route configuration - single source of truth
const PAGE_CONFIG: Record<string, PageConfig> = {
  "/admin": {
    title: "Dashboard",
    description: "Ringkasan bisnis hari ini",
    icon: LayoutDashboard,
  },
  "/admin/orders": {
    title: "Pesanan Pickup",
    description: "Kelola pesanan ambil ditempat",
    icon: Store,
  },
  "/admin/delivery": {
    title: "Pengiriman",
    description: "Kelola pesanan delivery dan kurir",
    icon: Truck,
  },
  "/admin/products": {
    title: "Produk & Menu",
    description: "Kelola daftar menu dan harga",
    icon: Coffee,
  },
  "/admin/settings": {
    title: "Pengaturan",
    description: "Kelola profil dan preferensi",
    icon: Settings,
  },
  "/admin/settings/whatsapp": {
    title: "Integrasi WhatsApp",
    description: "Hubungkan Robot WA Gateway untuk notifikasi otomatis",
    icon: MessageCircle,
    iconColor: "text-green-600",
  },
};

export default function Header() {
  const pathname = usePathname();

  // Get page config based on current route
  const config = PAGE_CONFIG[pathname] || {
    title: "Admin",
    description: "",
    icon: LayoutDashboard,
  };

  const Icon = config.icon;
  const iconColor = config.iconColor || "text-amber-600";

  // Tanggal hari ini
  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="flex h-20 shrink-0 items-center justify-between gap-4 border-b border-stone-200 bg-white px-8 shadow-sm z-30">
      {/* LEFT: Page Title with Icon */}
      <div className="flex items-center gap-4">
        <div
          className={`w-10 h-10 bg-stone-100 rounded-xl flex items-center justify-center ${iconColor}`}
        >
          <Icon size={20} aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-stone-900 tracking-tight">
            {config.title}
          </h1>
          {config.description && (
            <p className="text-xs text-stone-500">{config.description}</p>
          )}
        </div>
      </div>

      {/* RIGHT: Date */}
      <div className="flex items-center gap-3 px-4 py-2 bg-stone-50 rounded-xl border border-stone-200/50 shadow-sm">
        <Calendar size={16} className="text-amber-500" />
        <span className="text-sm font-medium text-stone-600">{today}</span>
      </div>
    </header>
  );
}
