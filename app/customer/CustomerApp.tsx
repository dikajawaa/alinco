"use client";

import { toast } from "sonner";
import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  doc,
  runTransaction,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  Coffee,
  CupSoda,
  UtensilsCrossed,
  ChevronRight,
  Minus,
  Plus,
  X,
  ShoppingBag,
  Store,
  Truck,
  Home,
  Receipt,
  Clock,
  CheckCircle,
} from "lucide-react";
import Hero from "./components/Hero";
import Navbar from "./components/Navbar";
import ProductGrid from "./components/ProductGrid";
import Modal from "../components/ui/Modal";

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  isActive: boolean;
  stock: number;
  originalPrice?: number;
}

interface CartItem extends Product {
  quantity: number;
  note?: string;
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  note: string;
}

interface Order {
  id: string;
  status: string;
  totalAmount: number;
  items: OrderItem[];
  createdAt: Timestamp;
  orderType: string;
}

export default function CustomerApp() {
  const [activeTab, setActiveTab] = useState<"menu" | "status">("menu");

  // Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");

  // Cart States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [orderRefresher, setOrderRefresher] = useState(0);

  // Checkout Form
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderType, setOrderType] = useState<"pickup" | "delivery">("pickup");
  const [address, setAddress] = useState("");

  // Load LocalStorage for My Orders
  useEffect(() => {
    const allStoredOrders: string[] = JSON.parse(
      localStorage.getItem("myOrders") || "[]",
    );
    // Firestore 'IN' query supports max 30 values, take the most recent ones
    const storedOrders = allStoredOrders.slice(-30);
    if (storedOrders.length > 0) {
      // Subscribe to my orders in Firestore
      const q = query(
        collection(db, "orders"),
        where("__name__", "in", storedOrders),
      );
      const unsub = onSnapshot(q, (snapshot) => {
        const orders = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Order[];

        // Sort manual by createdAt desc
        orders.sort(
          (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0),
        );

        setMyOrders(orders);
      });
      return () => unsub();
    }
  }, [orderRefresher]);

  // Fetch Products
  useEffect(() => {
    const q = query(collection(db, "products"), where("isActive", "==", true));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const prodData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];
      setProducts(prodData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Filter Logic
  const filteredProducts = products.filter(
    (p) => activeCategory === "all" || p.category === activeCategory,
  );

  // Cart Logic
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      }),
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Checkout Handling (Fixed Transaction: Read-Execute-Write Pattern)
  const handleCheckout = async () => {
    if (!customerName || !customerPhone || cart.length === 0) return;

    try {
      const newOrderRef = doc(collection(db, "orders"));

      await runTransaction(db, async (transaction) => {
        // TAHAP 1: BACA SEMUA (PRE-READ)
        const productReads = [];
        for (const item of cart) {
          const productRef = doc(db, "products", item.id);
          productReads.push(transaction.get(productRef));
        }

        const productDocs = await Promise.all(productReads);

        // TAHAP 2: VALIDASI & TULIS (WRITE)
        productDocs.forEach((docSnap, index) => {
          const item = cart[index];

          if (!docSnap.exists()) {
            throw new Error(`Produk "${item.name}" tidak ditemukan!`);
          }

          const currentStock = docSnap.data().stock || 0;
          if (currentStock < item.quantity) {
            throw new Error(
              `Stok "${item.name}" habis! (Sisa: ${currentStock})`,
            );
          }

          // Masukkan operasi update ke antrian transaksi
          transaction.update(docSnap.ref, {
            stock: currentStock - item.quantity,
          });
        });

        // Tulis Order Baru
        transaction.set(newOrderRef, {
          customerName,
          customerPhone,
          orderType,
          address: orderType === "delivery" ? address : "",
          items: cart.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            note: item.note || "",
          })),
          totalAmount: cartTotal,
          status: "new",
          createdAt: serverTimestamp(),
        });
      });

      // Sukses
      const existingIds = JSON.parse(localStorage.getItem("myOrders") || "[]");
      localStorage.setItem(
        "myOrders",
        JSON.stringify([...existingIds, newOrderRef.id]),
      );

      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setAddress("");
      setIsCheckoutModalOpen(false);
      setIsCartOpen(false);

      // TRIGGER SUCCESS MODAL (PREMIUM UX) & REFRESH ORDERS
      setOrderRefresher((prev) => prev + 1);
      setIsSuccessOpen(true);
    } catch (error) {
      console.error("Gagal Checkout:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      toast.error("Gagal memproses pesanan", {
        description: errorMessage,
        duration: 5000,
      });
    }
  };

  // Helper: Status Badge Customer Side (UPDATED)
  const getStatusInfo = (status: string, type: string) => {
    switch (status) {
      case "new":
        return {
          label: "Menunggu Konfirmasi",
          color: "bg-blue-100 text-blue-700",
          icon: Clock,
        };
      case "processing":
        return {
          label: "Sedang Dibuat",
          color: "bg-amber-100 text-amber-700",
          icon: Coffee,
        };
      case "ready":
        return type === "delivery"
          ? {
              label: "Sedang Diantar 🛵",
              color: "bg-indigo-100 text-indigo-700",
              icon: Truck,
            }
          : {
              label: "Siap Diambil ✅",
              color: "bg-green-100 text-green-700",
              icon: Store,
            };
      case "completed":
        return {
          label: "Selesai",
          color: "bg-stone-100 text-stone-600",
          icon: CheckCircle,
        };
      case "cancelled":
        return {
          label: "Dibatalkan",
          color: "bg-red-100 text-red-700",
          icon: X,
        };
      default:
        return { label: status, color: "bg-stone-100", icon: Clock };
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-stone-900 font-sans pb-24 selection:bg-amber-100">
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      <div className="max-w-xl mx-auto bg-white min-h-screen shadow-2xl shadow-stone-200/50">
        {/* --- TAB MENU (HOME) --- */}
        {activeTab === "menu" && (
          <div className="animate-in fade-in duration-300">
            <Hero />

            {/* Category Tabs (Non-Sticky - Scrolls with Content) */}
            <div className="bg-white pt-6 pb-4 px-4 border-b border-stone-50">
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {[
                  { id: "all", label: "Semua", icon: null },
                  { id: "coffee", label: "Coffee", icon: Coffee },
                  { id: "non-coffee", label: "Non-Coffee", icon: CupSoda },
                  { id: "food", label: "Makanan", icon: UtensilsCrossed },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`
                      flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all active:scale-95 cursor-pointer
                      ${
                        activeCategory === cat.id
                          ? "bg-stone-900 text-white shadow-lg shadow-stone-200"
                          : "bg-stone-50 text-stone-500 hover:bg-stone-100"
                      }
                    `}
                  >
                    {cat.icon && <cat.icon size={16} />}
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Product Grid */}
            <div className="mt-4">
              <h2 className="px-5 mb-4 text-xl font-bold tracking-tight text-stone-800">
                {activeCategory === "all" ? "Semua Menu" : "Pilihan Menu"}
              </h2>
              <ProductGrid
                products={filteredProducts}
                loading={loading}
                onAddToCart={addToCart}
              />
            </div>
          </div>
        )}

        {/* --- TAB STATUS (ORDERS) --- */}
        {activeTab === "status" && (
          <div className="pt-24 px-4 min-h-screen animate-in fade-in duration-300 pb-32">
            <h2 className="text-2xl font-bold mb-6 px-1">Pesanan Saya</h2>

            {myOrders.length === 0 ? (
              <div className="text-center py-20 bg-stone-50 rounded-3xl mx-1">
                <Receipt className="w-16 h-16 text-stone-300 mx-auto mb-4" />
                <h3 className="text-stone-900 font-bold text-lg">
                  Belum ada pesanan
                </h3>
                <p className="text-stone-500 mb-6 text-sm px-10">
                  Yuk pesan kopi favoritmu sekarang dan rasakan kenikmatannya!
                </p>
                <button
                  onClick={() => setActiveTab("menu")}
                  className="bg-stone-900 text-white px-8 py-3 rounded-xl font-bold shadow-xl shadow-stone-200 active:scale-95 transition-transform cursor-pointer"
                >
                  Pesan Sekarang
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {myOrders.map((order) => {
                  // PASS ORDER TYPE HERE
                  const statusInfo = getStatusInfo(
                    order.status,
                    order.orderType,
                  );
                  const StatusIcon = statusInfo.icon;

                  return (
                    <div
                      key={order.id}
                      className="relative bg-amber-50 shadow-lg shadow-stone-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                    >
                      {/* Zigzag top edge */}
                      <div className="absolute top-0 left-0 right-0 h-3 bg-[linear-gradient(135deg,transparent_33.33%,#fef3c7_33.33%,#fef3c7_66.66%,transparent_66.66%),linear-gradient(225deg,transparent_33.33%,#fef3c7_33.33%,#fef3c7_66.66%,transparent_66.66%)] bg-[length:12px_100%] -translate-y-full" />

                      <div className="p-5">
                        {/* Header: Store name */}
                        <div className="text-center mb-4 pb-3 border-b-2 border-dashed border-stone-300">
                          <h3 className="font-black text-lg tracking-tight text-stone-800">
                            JUMA.<span className="text-amber-600">CO</span>
                          </h3>
                          <p className="text-[10px] text-stone-400 mt-1">
                            Jl. Jamin Ginting, Medan
                          </p>
                        </div>

                        {/* Order info */}
                        <div className="flex justify-between items-center mb-3 text-xs">
                          <span className="font-mono text-stone-500">
                            #{order.id.slice(0, 6)}
                          </span>
                          {order.createdAt && (
                            <span className="text-stone-400">
                              {new Date(
                                order.createdAt.seconds * 1000,
                              ).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          )}
                        </div>

                        {/* Dashed divider */}
                        <div className="border-t border-dashed border-stone-300 my-3" />

                        {/* Items */}
                        <div className="space-y-2 mb-3">
                          {order.items.map((item: OrderItem) => (
                            <div
                              key={item.id}
                              className="flex justify-between text-sm font-mono"
                            >
                              <span className="text-stone-700">
                                {item.quantity}x {item.name}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Dashed divider */}
                        <div className="border-t border-dashed border-stone-300 my-3" />

                        {/* Total */}
                        <div className="flex justify-between items-center font-mono">
                          <span className="text-stone-500 text-sm">TOTAL</span>
                          <span className="font-bold text-lg text-stone-800">
                            Rp {order.totalAmount.toLocaleString("id-ID")}
                          </span>
                        </div>

                        {/* Status */}
                        <div className="mt-4 pt-3 border-t border-dashed border-stone-300 text-center">
                          <div
                            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold ${
                              order.status === "completed"
                                ? "bg-green-100 text-green-700"
                                : order.status === "cancelled"
                                  ? "bg-red-100 text-red-700"
                                  : order.status === "processing"
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            <StatusIcon size={14} />
                            {statusInfo.label}
                          </div>
                        </div>
                      </div>

                      {/* Zigzag bottom edge */}
                      <div className="absolute bottom-0 left-0 right-0 h-3 bg-[linear-gradient(45deg,transparent_33.33%,#fef3c7_33.33%,#fef3c7_66.66%,transparent_66.66%),linear-gradient(-45deg,transparent_33.33%,#fef3c7_33.33%,#fef3c7_66.66%,transparent_66.66%)] bg-[length:12px_100%] translate-y-full" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* --- FLOATING BOTTOM NAVIGATION (Capsule Style) --- */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-[280px]">
        <div className="flex items-center justify-between p-1.5 bg-stone-900/95 backdrop-blur-xl border border-white/10 rounded-full shadow-2xl shadow-stone-900/40 transform transition-all hover:scale-105 duration-300">
          <button
            onClick={() => setActiveTab("menu")}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-full transition-all duration-300 cursor-pointer relative overflow-hidden group
              ${activeTab === "menu" ? "bg-white/15 text-white shadow-inner" : "text-stone-400 hover:text-white hover:bg-white/5"}`}
          >
            <div className="relative z-10 flex items-center gap-2">
              <Home size={20} strokeWidth={activeTab === "menu" ? 2.5 : 2} />
              {activeTab === "menu" && (
                <span className="text-xs font-bold animate-in fade-in slide-in-from-left-2 duration-300">
                  Menu
                </span>
              )}
            </div>
          </button>

          <button
            onClick={() => setActiveTab("status")}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-full transition-all duration-300 cursor-pointer relative overflow-hidden group
              ${activeTab === "status" ? "bg-amber-600 text-white shadow-lg shadow-amber-900/20" : "text-stone-400 hover:text-white hover:bg-white/5"}`}
          >
            <div className="relative z-10 flex items-center gap-2">
              <Receipt
                size={20}
                strokeWidth={activeTab === "status" ? 2.5 : 2}
              />
              {activeTab === "status" && (
                <span className="text-xs font-bold animate-in fade-in slide-in-from-right-2 duration-300">
                  Pesanan
                </span>
              )}
              {/* Notification Dot for Active Orders */}
              {activeTab !== "status" &&
                myOrders.some(
                  (o) => o.status !== "completed" && o.status !== "cancelled",
                ) && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-stone-900 animate-pulse"></span>
                )}
            </div>
          </button>
        </div>
      </div>

      {/* --- FLOATING CART (Hanya muncul di Menu Tab & ada item) --- */}
      {activeTab === "menu" && cart.length > 0 && !isCartOpen && (
        <div className="fixed bottom-24 left-0 right-0 z-40 p-4 animate-in slide-in-from-bottom-4">
          <div className="max-w-xl mx-auto">
            <button
              onClick={() => setIsCartOpen(true)}
              className="w-full bg-white text-stone-900 p-4 rounded-3xl shadow-2xl shadow-stone-200 border border-stone-100 flex items-center justify-between cursor-pointer active:scale-95 transition-transform"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center bg-stone-900 text-white rounded-full font-bold text-sm shadow-md">
                  {cartCount}
                </div>
                <div className="text-left">
                  <p className="text-xs text-stone-400 font-bold uppercase tracking-wider">
                    Total
                  </p>
                  <span className="font-bold text-xl">
                    Rp {cartTotal.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-amber-50 pl-3 pr-2 py-1.5 rounded-full text-amber-700 font-bold text-sm">
                Checkout <ChevronRight size={16} />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* --- CART MODAL --- */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[60] flex flex-col justify-end sm:justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <button
            className="flex-1"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
          />
          <div className="bg-white w-full sm:max-w-md sm:mx-auto sm:rounded-3xl rounded-t-3xl p-6 max-h-[85vh] flex flex-col animate-in slide-in-from-bottom-20 duration-300 shadow-2xl">
            <div className="w-12 h-1.5 bg-stone-200 rounded-full mx-auto mb-6" />
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-stone-900">Keranjang</h2>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 bg-stone-50 rounded-full text-stone-500 hover:bg-stone-100 cursor-pointer"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-6 pr-2">
              {cart.length === 0 ? (
                <div className="text-center py-10">
                  <ShoppingBag
                    size={48}
                    className="text-stone-200 mx-auto mb-4"
                  />
                  <p className="text-stone-500">Keranjang kosong.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-20 h-20 bg-stone-100 rounded-xl shrink-0 overflow-hidden flex items-center justify-center">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-stone-400 text-xs">No Image</span>
                      )}
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <h4 className="font-bold text-stone-900 line-clamp-1">
                          {item.name}
                        </h4>
                        <p className="text-sm font-bold text-amber-600">
                          Rp {item.price.toLocaleString("id-ID")}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-xs font-medium text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          Hapus
                        </button>
                        <div className="flex items-center gap-3 bg-stone-50 rounded-lg p-1 border border-stone-100">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-7 h-7 flex items-center justify-center bg-white rounded-md shadow-sm text-stone-600 active:scale-95 transition-transform cursor-pointer"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-sm font-bold w-4 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-7 h-7 flex items-center justify-center bg-stone-900 text-white rounded-md shadow-sm active:scale-95 transition-transform cursor-pointer"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <div className="border-t border-stone-100 mt-6 pt-4 space-y-4">
                <div className="flex justify-between text-lg font-bold text-stone-900">
                  <span>Total Pembayaran</span>
                  <span>Rp {cartTotal.toLocaleString("id-ID")}</span>
                </div>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutModalOpen(true);
                  }}
                  className="w-full bg-amber-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-amber-700 transition-colors shadow-lg shadow-amber-200 active:scale-95 transform cursor-pointer flex items-center justify-center gap-2"
                >
                  Lanjut Pembayaran <ChevronRight size={20} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHECKOUT MODAL Reusable */}
      <Modal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        title="Konfirmasi Pesanan"
        description="Lengkapi data pemesan"
      >
        <div className="space-y-6 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setOrderType("pickup")}
              className={`py-3 px-4 rounded-xl text-sm font-bold border-2 transition-all flex flex-col items-center gap-2 cursor-pointer ${orderType === "pickup" ? "border-amber-500 bg-amber-50 text-amber-700" : "border-stone-100 bg-white text-stone-400 hover:border-stone-200"}`}
            >
              <Store size={24} /> Ambil Sendiri
            </button>
            <button
              onClick={() => setOrderType("delivery")}
              className={`py-3 px-4 rounded-xl text-sm font-bold border-2 transition-all flex flex-col items-center gap-2 cursor-pointer ${orderType === "delivery" ? "border-blue-500 bg-blue-50 text-blue-700" : "border-stone-100 bg-white text-stone-400 hover:border-stone-200"}`}
            >
              <Truck size={24} /> Delivery
            </button>
          </div>
          <div>
            <label
              htmlFor="customer-name"
              className="block text-sm font-bold text-stone-700 mb-2"
            >
              Nama Anda
            </label>
            <input
              id="customer-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Tulis nama disini..."
              className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 font-medium focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="customer-phone"
              className="block text-sm font-bold text-stone-700 mb-2"
            >
              Nomor WhatsApp
            </label>
            <input
              id="customer-phone"
              type="tel"
              value={customerPhone}
              onChange={(e) =>
                setCustomerPhone(e.target.value.replaceAll(/\D/g, ""))
              }
              placeholder="Contoh: 08123456789"
              className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 font-medium focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
          {orderType === "delivery" && (
            <div>
              <label
                htmlFor="customer-address"
                className="block text-sm font-bold text-stone-700 mb-2"
              >
                Alamat Pengiriman
              </label>
              <textarea
                id="customer-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Alamat lengkap..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          )}
          <div className="pt-4 border-t border-stone-100">
            <button
              onClick={handleCheckout}
              disabled={
                !customerName ||
                !customerPhone ||
                (orderType === "delivery" && !address)
              }
              className="w-full bg-stone-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-stone-800 transition-all shadow-xl active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              Pesan Sekarang
            </button>
          </div>
        </div>
      </Modal>

      {/* SUCCESS MODAL (PREMIUM) */}
      <Modal
        isOpen={isSuccessOpen}
        onClose={() => {
          setIsSuccessOpen(false);
          setActiveTab("status");
        }}
        title=""
        description=""
      >
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-in zoom-in duration-300">
            <CheckCircle size={40} className="text-green-600" strokeWidth={3} />
          </div>
          <h2 className="text-2xl font-bold text-stone-900 mb-2">
            Pesanan Berhasil!
          </h2>
          <p className="text-stone-500 mb-8 max-w-[200px]">
            Terima kasih sudah memesan di Alin Coffee.
          </p>
          <button
            onClick={() => {
              setIsSuccessOpen(false);
              setActiveTab("status");
            }}
            className="w-full bg-stone-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-stone-800 transition-all shadow-xl active:scale-95 cursor-pointer"
          >
            Lihat Pesanan Saya
          </button>
        </div>
      </Modal>
    </div>
  );
}
