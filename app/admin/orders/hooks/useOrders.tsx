import { useState, useEffect } from "react";
import {
  collection,
  query,
  orderBy,
  limit,
  where,
  onSnapshot,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Order } from "../../types/order.types";

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(
      collection(db, "orders"),
      where("orderType", "==", "pickup"),
      orderBy("createdAt", "desc"),
      limit(100),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        try {
          const data = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as Order[];

          setOrders(data);
          setLoading(false);
          setError(null);
        } catch (parseError) {
          console.error("Error parsing orders:", parseError);
          setError("Gagal memproses data pesanan");
          setLoading(false);
        }
      },
      (snapshotError) => {
        console.error("Firestore snapshot error:", snapshotError);

        if (snapshotError.code === "failed-precondition") {
          setError(
            "Firestore index belum ready. Klik link di console untuk create index.",
          );
        } else {
          setError("Gagal memuat pesanan. Periksa koneksi Anda.");
        }
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const formatOrderDate = (timestamp: Timestamp | undefined): string => {
    if (!timestamp) return "Baru saja";

    try {
      const seconds = timestamp.seconds;
      return new Date(seconds * 1000).toLocaleString("id-ID", {
        dateStyle: "full",
        timeStyle: "short",
      });
    } catch (err) {
      console.error("Error formatting date:", err);
      return "Tanggal tidak valid";
    }
  };

  return {
    orders,
    loading,
    error,
    formatOrderDate,
  };
};
