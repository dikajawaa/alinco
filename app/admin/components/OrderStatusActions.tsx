import { CheckCircle, Loader2, Store } from "lucide-react";
import { OrderStatus } from "../types/order.types";

interface OrderStatusActionsProps {
  orderId: string;
  status: OrderStatus;
  isUpdating: boolean;
  onUpdateStatus: (orderId: string, newStatus: OrderStatus) => void;
  onCancel: (orderId: string) => void;
}

export const OrderStatusActions = ({
  orderId,
  status,
  isUpdating,
  onUpdateStatus,
  onCancel,
}: OrderStatusActionsProps) => {
  const handleClick = (e: React.MouseEvent, action: () => void) => {
    e.stopPropagation();
    action();
  };

  if (status === "new") {
    return (
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={(e) =>
            handleClick(e, () => onUpdateStatus(orderId, "processing"))
          }
          disabled={isUpdating}
          className="w-full bg-stone-900 text-white py-3 rounded-xl font-bold hover:bg-stone-800 shadow-lg shadow-stone-200 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUpdating && <Loader2 size={18} className="animate-spin" />}
          <CheckCircle size={18} /> Terima & Proses
        </button>
        <button
          type="button"
          onClick={(e) => handleClick(e, () => onCancel(orderId))}
          disabled={isUpdating}
          className="w-full bg-white border border-stone-200 text-red-600 py-3 rounded-xl font-bold hover:bg-red-50 hover:border-red-100 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
        >
          Tolak Pesanan
        </button>
      </div>
    );
  }

  if (status === "processing") {
    return (
      <button
        type="button"
        onClick={(e) => handleClick(e, () => onUpdateStatus(orderId, "ready"))}
        disabled={isUpdating}
        className="w-full bg-amber-500 text-white py-3 rounded-xl font-bold hover:bg-amber-600 shadow-lg shadow-amber-200 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        {isUpdating && <Loader2 size={18} className="animate-spin" />}
        <CheckCircle size={18} /> Pesanan Siap (Panggil)
      </button>
    );
  }

  if (status === "ready") {
    return (
      <button
        type="button"
        onClick={(e) =>
          handleClick(e, () => onUpdateStatus(orderId, "completed"))
        }
        disabled={isUpdating}
        className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-200 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        {isUpdating && <Loader2 size={18} className="animate-spin" />}
        <Store size={18} /> Selesai (Sudah Diambil)
      </button>
    );
  }

  return null;
};
