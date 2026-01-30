import { useState } from "react";
import { doc, runTransaction, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { toast } from "sonner";
import { sendWhatsAppMessage, getCancellationMessage } from "@/lib/whatsapp";
import { Order } from "../../types/delivery.types";

export const useDeliveryCancellation = (orders: Order[]) => {
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState<string | null>(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  const openCancellationModal = (orderId: string) => {
    setOrderToCancel(orderId);
    setCancelModalOpen(true);
  };

  const closeCancellationModal = () => {
    if (!isCancelling) {
      setCancelModalOpen(false);
      setOrderToCancel(null);
      setCancellationReason("");
    }
  };

  const validateReason = (): { valid: boolean; error?: string } => {
    if (!cancellationReason.trim()) {
      return { valid: false, error: "Alasan pembatalan wajib diisi" };
    }

    if (cancellationReason.trim().length < 10) {
      return {
        valid: false,
        error: "Alasan terlalu singkat (minimal 10 karakter)",
      };
    }

    return { valid: true };
  };

  const cancelOrder = async (): Promise<void> => {
    if (!orderToCancel) {
      toast.error("Order ID tidak valid");
      return;
    }

    const validation = validateReason();
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    setIsCancelling(true);

    try {
      const orderRef = doc(db, "orders", orderToCancel);

      await runTransaction(db, async (transaction) => {
        const orderSnapshot = await transaction.get(orderRef);
        if (!orderSnapshot.exists()) {
          throw new Error("Order tidak ditemukan");
        }

        const orderData = orderSnapshot.data() as Order;

        // Restore stock for each item
        for (const item of orderData.items) {
          // Security: Validate item ID to prevent path traversal
          if (
            !item.id ||
            typeof item.id !== "string" ||
            item.id.includes("/")
          ) {
            console.warn(`Skipping invalid item ID: ${item.id}`);
            continue;
          }

          const productRef = doc(db, "products", item.id);
          const productDoc = await transaction.get(productRef);

          if (productDoc.exists()) {
            const currentStock = Number(productDoc.data().stock) || 0;
            const quantityToRestore = Number(item.quantity) || 0;

            transaction.update(productRef, {
              stock: currentStock + quantityToRestore,
            });
          }
        }

        transaction.update(orderRef, {
          status: "cancelled",
          cancelledAt: Timestamp.now(),
          cancellationReason: cancellationReason.trim(),
        });
      });

      toast.success("Pesanan dibatalkan & stok dikembalikan");

      // Send WhatsApp notification
      const targetOrder = orders.find((o) => o.id === orderToCancel);
      if (targetOrder?.customerPhone) {
        const message = getCancellationMessage(
          targetOrder.customerName,
          orderToCancel,
          cancellationReason,
          "delivery",
        );

        const sent = await sendWhatsAppMessage(
          targetOrder.customerPhone,
          message,
        );

        if (sent) {
          toast.success("Notifikasi pembatalan terkirim ke customer");
        }
      }

      closeCancellationModal();
    } catch (error) {
      console.error("Error during cancellation:", error);
      toast.error("Gagal membatalkan pesanan");
      throw error;
    } finally {
      setIsCancelling(false);
    }
  };

  return {
    cancelModalOpen,
    orderToCancel,
    cancellationReason,
    isCancelling,
    openCancellationModal,
    closeCancellationModal,
    setCancellationReason,
    cancelOrder,
    validateReason,
  };
};
