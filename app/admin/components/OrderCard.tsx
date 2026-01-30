import { Coffee, Store, ChevronDown, ChevronUp } from "lucide-react";
import { Order, OrderStatus } from "../types/order.types";
import { STATUS_COLORS, STATUS_LABELS } from "../constants/order.constants";

interface OrderCardProps {
  order: Order;
  isExpanded: boolean;
  onToggleExpand: (orderId: string) => void;
  children?: React.ReactNode; // For OrderDetails component
}

export const OrderCard = ({
  order,
  isExpanded,
  onToggleExpand,
  children,
}: OrderCardProps) => {
  const getStatusColor = (status: OrderStatus): string => {
    return STATUS_COLORS[status] || STATUS_COLORS.cancelled;
  };

  const getStatusLabel = (status: OrderStatus): string => {
    return STATUS_LABELS[status] || status;
  };

  return (
    <div
      className={`bg-white rounded-xl border transition-all duration-200 overflow-hidden ${
        isExpanded
          ? "border-amber-200 shadow-md ring-1 ring-amber-100"
          : "border-stone-200 shadow-sm hover:shadow-md hover:border-stone-300"
      }`}
    >
      <button
        type="button"
        className="p-5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between cursor-pointer w-full text-left"
        onClick={() => onToggleExpand(order.id)}
        aria-expanded={isExpanded}
        aria-controls={`order-details-${order.id}`}
      >
        <div className="flex items-center gap-4 flex-1">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-2 bg-white ${
              getStatusColor(order.status).split(" ")[2] || "border-stone-100"
            }`}
            aria-hidden="true"
          >
            <Coffee
              size={24}
              className={getStatusColor(order.status).split(" ")[1]}
            />
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-lg text-stone-900">
                {order.customerName}
              </h3>
              <span className="text-xs font-mono text-stone-400 bg-stone-50 px-1.5 py-0.5 rounded border border-stone-100">
                #{order.id.slice(0, 6)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-stone-500 flex-wrap">
              <Store size={14} aria-hidden="true" />
              <span>Pickup (Ambil Sendiri)</span>
              <span className="text-stone-300" aria-hidden="true">
                •
              </span>
              <span>{order.items.length} Barang</span>
              <span className="text-stone-300" aria-hidden="true">
                •
              </span>
              <span className="font-semibold text-stone-900">
                Rp {order.totalAmount.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}
          >
            {getStatusLabel(order.status)}
          </span>
          <span
            className="p-2 text-stone-400 hover:bg-stone-50 rounded-full transition-colors inline-flex"
            aria-label={isExpanded ? "Tutup detail" : "Buka detail"}
          >
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </span>
        </div>
      </button>

      {isExpanded && children}
    </div>
  );
};
