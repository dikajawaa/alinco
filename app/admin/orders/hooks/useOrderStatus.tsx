import { useState } from "react";
import { doc, runTransaction, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { toast } from "sonner";
import { sendWhatsAppMessage, getPickupReadyMessage } from "@/lib/whatsapp";
import { Order, OrderStatus } from "../../types/order.types";
import { STATUS_SUCCESS_MESSAGES } from "../../constants/order.constants";

export const useOrderStatus = (orders: Order[]) => {
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const updateStatus = async (
    orderId: string,
    newStatus: OrderStatus,
  ): Promise<void> => {
    setUpdatingOrderId(orderId);

    try {
      const orderRef = doc(db, "orders", orderId);

      await runTransaction(db, async (transaction) => {
        const orderSnapshot = await transaction.get(orderRef);
        if (!orderSnapshot.exists()) {
          throw new Error("Order tidak ditemukan");
        }

        transaction.update(orderRef, {
          status: newStatus,
          updatedAt: Timestamp.now(),
        });
      });

      // Send WhatsApp notification
      if (newStatus === "ready") {
        const targetOrder = orders.find((o) => o.id === orderId);
        if (targetOrder?.customerPhone) {
          const message = getPickupReadyMessage(targetOrder.customerName);
          const sent = await sendWhatsAppMessage(
            targetOrder.customerPhone,
            message,
          );

          if (sent) {
            toast.success("Notifikasi WhatsApp terkirim ke customer");
          }
        }
      }

      toast.success(STATUS_SUCCESS_MESSAGES[newStatus] || "Status diperbarui");
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Gagal update status", {
        description:
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan tidak diketahui",
      });
      throw error;
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return {
    updatingOrderId,
    updateStatus,
  };
};
