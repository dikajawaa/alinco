"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, collection, query, where } from "firebase/firestore";
import Modal from "../../components/ui/Modal";
import {
  LayoutDashboard,
  Coffee,
  Truck,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Store,
  Bell,
  Volume2,
  MessageCircle,
} from "lucide-react";

// Helper to unlock audio silently
const unlockAudio = (audio: HTMLAudioElement) => {
  return new Promise<void>((resolve, reject) => {
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          audio.pause();
          audio.currentTime = 0;
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    } else {
      resolve();
    }
  });
};

interface MenuItem {
  name: string;
  icon: React.ElementType;
  path: string;
  count?: number;
}

interface MenuGroup {
  title: string;
  items: MenuItem[];
}

export default function AdminSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Audio Permission State
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);

  // Badge Counters & Notif Logic
  const [newPickupCount, setNewPickupCount] = useState(0);
  const [newDeliveryCount, setNewDeliveryCount] = useState(0);
  const [showToast, setShowToast] = useState<{
    message: string;
    type: "pickup" | "delivery";
  } | null>(null);

  // Ref
  const prevPickupCountRef = useRef(0);
  const prevDeliveryCountRef = useRef(0);
  const isFirstLoadRef = useRef(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  const pathname = usePathname();
  const { user, signOut } = useAuth();

  // Initialize Audio Object
  useEffect(() => {
    audioRef.current = new Audio("/sounds/notif.mp3");

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Auto-unlock audio on user interaction
  useEffect(() => {
    const handleInteraction = () => {
      if (audioRef.current && !isAudioEnabled) {
        unlockAudio(audioRef.current)
          .then(() => {
            setIsAudioEnabled(true);
          })
          .catch((err) => {
            console.log("Audio unlock pending, waiting for interaction", err);
          });
      }
    };

    window.addEventListener("click", handleInteraction);
    window.addEventListener("keydown", handleInteraction);
    window.addEventListener("touchstart", handleInteraction);

    return () => {
      window.removeEventListener("click", handleInteraction);
      window.removeEventListener("keydown", handleInteraction);
      window.removeEventListener("touchstart", handleInteraction);
    };
  }, [isAudioEnabled]);

  // Manual enable audio button
  const enableAudio = () => {
    if (audioRef.current) {
      unlockAudio(audioRef.current).then(() => setIsAudioEnabled(true));
    }
  };

  // Play notification sound (MP3 only, no TTS)
  const playNotificationSound = () => {
    console.log("[NOTIF] playNotificationSound called", {
      isAudioEnabled,
      hasAudioRef: !!audioRef.current,
    });

    if (!isAudioEnabled || !audioRef.current) {
      console.warn("[NOTIF] Cannot play: audio not enabled or ref missing");
      return;
    }

    audioRef.current.currentTime = 0;
    audioRef.current
      .play()
      .then(() => {
        console.log("[NOTIF] ✅ Sound played successfully!");
      })
      .catch((err) => {
        console.error("[NOTIF] ❌ Audio playback blocked:", err);
      });
  };

  // Cleanup toast timer
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Listen Firestore & Trigger Notifications
  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribeUser = onSnapshot(
      doc(db, "users", user.uid),
      (docSnap) => {
        if (docSnap.exists()) setAvatarUrl(docSnap.data().avatarUrl || null);
      },
    );

    const q = query(collection(db, "orders"), where("status", "==", "new"));
    const unsubscribeOrders = onSnapshot(q, (snapshot) => {
      let pickup = 0;
      let delivery = 0;
      snapshot.docs.forEach((doc) => {
        const data = doc.data();
        if (data.orderType === "delivery") delivery++;
        else pickup++;
      });

      // Trigger notifications only after first load
      console.log("[NOTIF] Order snapshot update:", {
        pickup,
        delivery,
        prevPickup: prevPickupCountRef.current,
        prevDelivery: prevDeliveryCountRef.current,
        isFirstLoad: isFirstLoadRef.current,
        isAudioEnabled,
      });

      if (!isFirstLoadRef.current) {
        if (pickup > prevPickupCountRef.current) {
          console.log("[NOTIF] 🆕 New pickup order detected!");
          playNotificationSound();
          setShowToast({ message: "Pesanan Pickup Baru! 🛍️", type: "pickup" });
          if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
          toastTimerRef.current = setTimeout(() => setShowToast(null), 5000);
        }
        if (delivery > prevDeliveryCountRef.current) {
          console.log("[NOTIF] 🆕 New delivery order detected!");
          playNotificationSound();
          setShowToast({
            message: "Pesanan Delivery Baru! 🛵",
            type: "delivery",
          });
          if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
          toastTimerRef.current = setTimeout(() => setShowToast(null), 5000);
        }
      }

      setNewPickupCount(pickup);
      setNewDeliveryCount(delivery);
      prevPickupCountRef.current = pickup;
      prevDeliveryCountRef.current = delivery;
      isFirstLoadRef.current = false;
    });

    return () => {
      unsubscribeUser();
      unsubscribeOrders();
    };
  }, [user?.uid, isAudioEnabled]);

  // Menu Definitions
  const menuGroups: MenuGroup[] = [
    {
      title: "Ringkasan",
      items: [{ name: "Dashboard", icon: LayoutDashboard, path: "/admin" }],
    },
    {
      title: "Operasional",
      items: [
        {
          name: "Pesanan Pickup",
          icon: Store,
          path: "/admin/orders",
          count: newPickupCount,
        },
        {
          name: "Pesanan Delivery",
          icon: Truck,
          path: "/admin/delivery",
          count: newDeliveryCount,
        },
      ],
    },
    {
      title: "Katalog",
      items: [{ name: "Produk & Menu", icon: Coffee, path: "/admin/products" }],
    },
    {
      title: "Akun",
      items: [
        { name: "Pengaturan", icon: Settings, path: "/admin/settings" },
        {
          name: "Integrasi WA",
          icon: MessageCircle,
          path: "/admin/settings/whatsapp",
        },
      ],
    },
  ];

  const handleLogout = async () => {
    await signOut();
    setShowLogoutModal(false);
  };

  return (
    <>
      <aside
        className={`relative flex flex-col h-screen bg-stone-50 border-r border-stone-200 transition-[width] duration-200 ease-out will-change-[width] ${isCollapsed ? "w-20" : "w-64"}`}
      >
        {/* LOGO */}
        <div className="flex items-center gap-3 p-6 h-20 border-b border-stone-100">
          <a
            href={process.env.NEXT_PUBLIC_BRAND_LINK || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            title="Kunjungi Instagram Alin Coffee"
          >
            <div className="relative flex items-center justify-center flex-shrink-0 w-10 h-10 bg-amber-600 rounded-xl text-white shadow-lg shadow-amber-200">
              <Coffee strokeWidth={2.5} size={20} />
            </div>
            <div
              className={`flex flex-col ${isCollapsed ? "opacity-0 hidden" : "opacity-100"}`}
            >
              <span className="font-bold text-stone-900 text-lg tracking-tight whitespace-nowrap">
                 JUMA COFFE
              </span>
            </div>
          </a>
        </div>

        {/* AUDIO PERMISSION BANNER - Always visible */}
        {!isAudioEnabled && (
          <div
            className={`mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex flex-col gap-2 animate-in fade-in slide-in-from-top-2 ${isCollapsed ? "mx-2" : "mx-4"}`}
          >
            {!isCollapsed && (
              <div className="flex items-center gap-2 text-amber-800 text-xs font-bold">
                <Volume2 size={16} /> Suara Notifikasi Mati
              </div>
            )}
            <button
              onClick={enableAudio}
              type="button"
              className={`w-full bg-amber-600 text-white rounded-lg font-bold shadow-sm hover:bg-amber-700 active:scale-95 transition-all cursor-pointer ${isCollapsed ? "p-2" : "py-1.5 text-xs"}`}
              title="Aktifkan Suara Notifikasi"
            >
              {isCollapsed ? <Volume2 size={16} /> : "Aktifkan Suara"}
            </button>
          </div>
        )}

        {/* AUDIO STATUS INDICATOR (when enabled) */}
        {isAudioEnabled && isCollapsed && (
          <div className="mx-2 mt-4 p-2 bg-green-50 border border-green-200 rounded-xl flex items-center justify-center">
            <Volume2 size={16} className="text-green-600" />
          </div>
        )}

        {/* TOGGLE */}
        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-24 bg-white border border-stone-300 rounded-full p-1.5 shadow-md text-stone-600 hover:text-amber-700 hover:border-amber-400 transition-colors z-20 cursor-pointer"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* NAV */}
        <nav
          className={`flex-1 py-6 px-3 space-y-6 scrollbar-hide ${isCollapsed ? "overflow-hidden" : "overflow-y-auto"}`}
        >
          {menuGroups.map((group) => (
            <div key={group.title}>
              {!isCollapsed && (
                <h3 className="px-4 mb-2 text-xs font-semibold text-stone-400 uppercase tracking-wider">
                  {group.title}
                </h3>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.path;
                  const myCount = item.count || 0;
                  const showBadge = myCount > 0;
                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${isActive ? "bg-amber-50 text-amber-900 font-medium shadow-sm shadow-amber-100" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"}`}
                      title={isCollapsed ? item.name : ""}
                    >
                      <item.icon
                        size={20}
                        strokeWidth={isActive ? 2.5 : 2}
                        className={`flex-shrink-0 transition-colors ${isActive ? "text-amber-600" : "text-stone-400 group-hover:text-stone-600"}`}
                      />
                      {!isCollapsed && (
                        <span className="flex-1 whitespace-nowrap">
                          {item.name}
                        </span>
                      )}
                      {showBadge &&
                        (isCollapsed ? (
                          <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-stone-50 animate-pulse"></span>
                        ) : (
                          <span className="px-2 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full shadow-sm animate-in zoom-in duration-200">
                            {myCount}
                          </span>
                        ))}
                      {isActive && (
                        <div className="absolute left-0 w-1 h-6 bg-amber-600 rounded-r-full" />
                      )}
                      {isCollapsed && (
                        <div className="absolute left-full ml-2 px-2 py-1 bg-stone-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                          {item.name}
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* FOOTER */}
        <div className="p-3 border-t border-stone-200">
          <Link
            href="/admin/settings"
            className={`flex items-center gap-3 p-3 rounded-xl hover:bg-stone-100 transition-colors cursor-pointer group ${isCollapsed ? "justify-center" : ""}`}
          >
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-full ring-2 ring-stone-100 group-hover:ring-amber-200 shadow-sm overflow-hidden transition-all">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-stone-200 flex items-center justify-center text-stone-500 font-bold">
                    {user?.email?.charAt(0).toUpperCase() || "A"}
                  </div>
                )}
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-stone-900 truncate">
                  {user?.displayName || user?.email?.split("@")[0] || "Admin"}
                </p>
                <p className="text-xs text-stone-500 truncate">{user?.email}</p>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className={`mt-1 w-full flex items-center gap-2 p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer ${isCollapsed ? "justify-center" : "pl-4"}`}
          >
            <LogOut size={18} />
            {!isCollapsed && (
              <span className="text-xs font-medium">Keluar</span>
            )}
          </button>
        </div>
      </aside>

      {/* TOAST NOTIFICATION */}
      {showToast && (
        <div className="fixed top-6 right-6 z-[100] animate-in slide-in-from-right-10 fade-in duration-300">
          <div className="bg-stone-900 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 min-w-[300px] border border-stone-700">
            <div
              className={`p-2 rounded-full ${showToast.type === "pickup" ? "bg-amber-500" : "bg-indigo-500"} text-white`}
            >
              <Bell size={20} className="animate-bounce" />
            </div>
            <div>
              <h4 className="font-bold text-sm">Pesanan Baru!</h4>
              <p className="text-xs text-stone-300 mt-0.5">
                {showToast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowToast(null)}
              className="ml-auto text-stone-500 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* LOGOUT MODAL */}
      <Modal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="Konfirmasi Keluar"
        description="Apakah Anda yakin ingin keluar dari aplikasi admin?"
      >
        <div className="flex justify-end gap-3 mt-4">
          <button
            type="button"
            onClick={() => setShowLogoutModal(false)}
            className="px-4 py-2 text-sm font-medium text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors shadow-sm shadow-red-200 cursor-pointer"
          >
            Keluar
          </button>
        </div>
      </Modal>
    </>
  );
}
