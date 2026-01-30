import { useState, useEffect } from "react";
import {
  collection,
  query,
  orderBy,
  where,
  onSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { toast } from "sonner";
import { Order } from "../../types/delivery.types";

export const useDeliveryOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Primary query with composite index
    const q = query(
      collection(db, "orders"),
      where("orderType", "==", "delivery"),
      orderBy("createdAt", "desc"),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Order[];

        setOrders(data);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore error:", error);

        // Fallback: client-side filter if composite index not ready
        if (error.code === "failed-precondition") {
          console.warn(
            "⚠️ Composite index belum ada. Klik link di console untuk create.",
          );

          const fallbackQuery = query(
            collection(db, "orders"),
            orderBy("createdAt", "desc"),
          );

          onSnapshot(fallbackQuery, (snapshot) => {
            const data = snapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            })) as Order[];

            const deliveryOrders = data.filter(
              (order) => order.orderType === "delivery",
            );

            setOrders(deliveryOrders);
            setLoading(false);
          });
        } else {
          toast.error("Gagal memuat data pesanan");
          setLoading(false);
        }
      },
    );

    return () => unsubscribe();
  }, []);

  return {
    orders,
    loading,
  };
};
