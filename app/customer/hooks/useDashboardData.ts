import { useState, useEffect, useCallback } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { toast } from "sonner";
import { Order, DashboardStats } from "../components/constants";
import { calculateStats } from "../utils/utils";

export function useDashboardData() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    ordersToday: 0,
    activeMenu: 0,
    totalRevenue: 0,
    pendingOrders: 0,
  });
  const [allOrders, setAllOrders] = useState<Order[]>([]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      // Fetch orders from last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const ordersRef = collection(db, "orders");
      const ordersQuery = query(
        ordersRef,
        where("createdAt", ">=", thirtyDaysAgo),
        orderBy("createdAt", "desc"),
      );

      const [ordersSnapshot, productsSnapshot] = await Promise.all([
        getDocs(ordersQuery),
        getDocs(collection(db, "products")),
      ]);

      const orders = ordersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Order[];

      const activeMenuCount = productsSnapshot.size;

      // Calculate statistics
      const calculatedStats = calculateStats(orders, activeMenuCount);

      setStats(calculatedStats);
      setAllOrders(orders);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      toast.error("Gagal memuat data dashboard", {
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { loading, stats, allOrders, refetch: fetchData };
}
