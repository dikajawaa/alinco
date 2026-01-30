import { Truck } from "lucide-react";
import { OrderStatus } from "../types/delivery.types";

interface DeliveryCardHeaderProps {
  orderId: string;
  customerName: string;
  status: OrderStatus;
  getStatusColor: (status: OrderStatus) => string;
  getStatusLabel: (status: OrderStatus) => string;
}

export const DeliveryCardHeader = ({
  orderId,
  customerName,
  status,
  getStatusColor,
  getStatusLabel,
}: DeliveryCardHeaderProps) => {
  return (
    <div className="flex justify-between items-start mb-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
          <Truck size={20} />
        </div>
        <div>
          <h3 className="font-bold text-stone-900">{customerName}</h3>
          <p className="text-xs text-stone-500 font-mono">
            #{orderId.slice(0, 6)}
          </p>
        </div>
      </div>
      <span
        className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(status)}`}
      >
        {getStatusLabel(status)}
      </span>
    </div>
  );
};
