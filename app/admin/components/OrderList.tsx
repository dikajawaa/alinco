import { Order, OrderStatus } from "../types/order.types";
import { OrderCard } from "./OrderCard";
import { OrderDetails } from "./OrderDetails";
import { OrderStatusActions } from "./OrderStatusActions";
import { OrderSkeleton } from "./OrderSkeleton";
import { OrderEmptyState } from "./OrderEmptyState";
import { Timestamp } from "firebase/firestore";

interface OrderListProps {
  orders: Order[];
  loading: boolean;
  expandedOrderId: string | null;
  updatingOrderId: string | null;
  onToggleExpand: (orderId: string) => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onCancelOrder: (orderId: string) => void;
  formatDate: (timestamp: Timestamp | undefined) => string;
}

export const OrderList = ({
  orders,
  loading,
  expandedOrderId,
  updatingOrderId,
  onToggleExpand,
  onUpdateStatus,
  onCancelOrder,
  formatDate,
}: OrderListProps) => {
  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <OrderSkeleton key={`skeleton-${i}`} />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return <OrderEmptyState />;
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const isExpanded = expandedOrderId === order.id;
        const isUpdating = updatingOrderId === order.id;

        return (
          <OrderCard
            key={order.id}
            order={order}
            isExpanded={isExpanded}
            onToggleExpand={onToggleExpand}
          >
            <OrderDetails
              orderId={order.id}
              items={order.items}
              totalAmount={order.totalAmount}
              createdAt={order.createdAt}
              formatDate={formatDate}
            >
              <OrderStatusActions
                orderId={order.id}
                status={order.status}
                isUpdating={isUpdating}
                onUpdateStatus={onUpdateStatus}
                onCancel={onCancelOrder}
              />
            </OrderDetails>
          </OrderCard>
        );
      })}
    </div>
  );
};
