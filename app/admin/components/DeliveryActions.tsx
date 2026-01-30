import { CheckCircle, Truck, Loader2 } from "lucide-react";
import { OrderStatus } from "../types/delivery.types";

interface DeliveryActionsProps {
  orderId: string;
  status: OrderStatus;
  totalAmount: number;
  isUpdating: boolean;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onCancel: (orderId: string) => void;
}

export const DeliveryActions = ({
  orderId,
  status,
  totalAmount,
  isUpdating,
  onUpdateStatus,
  onCancel,
}: DeliveryActionsProps) => {
  return (
    <div className="flex items-center justify-between pt-2">
      <div className="text-stone-900 font-bold">
        Total: Rp {totalAmount.toLocaleString("id-ID")}
      </div>

      {status === "new" && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onUpdateStatus(orderId, "processing")}
            disabled={isUpdating}
            className="bg-stone-900 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-stone-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            aria-label="Proses pesanan"
          >
            {isUpdating && <Loader2 size={12} className="animate-spin" />}
            Proses
          </button>
          <button
            type="button"
            onClick={() => onCancel(orderId)}
            disabled={isUpdating}
            className="bg-white border border-stone-200 text-red-600 px-4 py-2 rounded-lg text-xs font-bold hover:bg-red-50 hover:border-red-100 transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Batalkan pesanan"
          >
            Batalkan
          </button>
        </div>
      )}

      {status === "processing" && (
        <button
          type="button"
          onClick={() => onUpdateStatus(orderId, "ready")}
          disabled={isUpdating}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 cursor-pointer disabled:opacity-50"
          aria-label="Mulai antar pesanan"
        >
          {isUpdating ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Truck size={14} />
          )}
          Mulai Antar
        </button>
      )}

      {status === "ready" && (
        <button
          type="button"
          onClick={() => onUpdateStatus(orderId, "completed")}
          disabled={isUpdating}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-green-700 transition-colors shadow-sm shadow-green-200 cursor-pointer disabled:opacity-50"
          aria-label="Tandai pesanan selesai"
        >
          {isUpdating ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <CheckCircle size={14} />
          )}
          Selesai
        </button>
      )}
    </div>
  );
};
