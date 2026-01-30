import { Order, OrderStatus } from "../types/delivery.types";
import { DeliveryCardHeader } from "./DeliveryCardHeader";
import { DeliveryAddress } from "./DeliveryAddress";
import { DeliveryItems } from "./DeliveryItems";
import { DeliveryActions } from "./DeliveryActions";

interface DeliveryCardProps {
  order: Order;
  isUpdating: boolean;
  getStatusColor: (status: OrderStatus) => string;
  getStatusLabel: (status: OrderStatus) => string;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onCancel: (orderId: string) => void;
}

export const DeliveryCard = ({
  order,
  isUpdating,
  getStatusColor,
  getStatusLabel,
  onUpdateStatus,
  onCancel,
}: DeliveryCardProps) => {
  return (
    <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm hover:shadow-md transition-shadow group">
      <DeliveryCardHeader
        orderId={order.id}
        customerName={order.customerName}
        status={order.status}
        getStatusColor={getStatusColor}
        getStatusLabel={getStatusLabel}
      />

      <DeliveryAddress
        address={order.address}
        customerPhone={order.customerPhone}
      />

      <DeliveryItems items={order.items} />

      <DeliveryActions
        orderId={order.id}
        status={order.status}
        totalAmount={order.totalAmount}
        isUpdating={isUpdating}
        onUpdateStatus={onUpdateStatus}
        onCancel={onCancel}
      />
    </div>
  );
};
