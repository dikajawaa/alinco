import { Truck } from "lucide-react";
import { Order, OrderStatus } from "../types/delivery.types";
import { DeliveryCard } from "./DeliveryCard";
import { DeliverySkeleton } from "./DeliverySkeleton";

interface DeliveryListProps {
  orders: Order[];
  loading: boolean;
  updatingOrder: string | null;
  getStatusColor: (status: OrderStatus) => string;
  getStatusLabel: (status: OrderStatus) => string;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onCancel: (orderId: string) => void;
}

export const DeliveryList = ({
  orders,
  loading,
  updatingOrder,
  getStatusColor,
  getStatusLabel,
  onUpdateStatus,
  onCancel,
}: DeliveryListProps) => {
  if (loading) {
    return (
      <output
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 block"
        aria-busy="true"
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <DeliverySkeleton key={`skeleton-${i}`} />
        ))}
      </output>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-stone-200">
        <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mb-4">
          <Truck className="text-stone-400" size={32} />
        </div>
        <p className="text-stone-500 font-medium">
          Tidak ada pengiriman saat ini
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      {orders.map((order) => (
        <DeliveryCard
          key={order.id}
          order={order}
          isUpdating={updatingOrder === order.id}
          getStatusColor={getStatusColor}
          getStatusLabel={getStatusLabel}
          onUpdateStatus={onUpdateStatus}
          onCancel={onCancel}
        />
      ))}
    </div>
  );
};
