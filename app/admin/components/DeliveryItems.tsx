import { OrderItem } from "../types/delivery.types";

interface DeliveryItemsProps {
  items: OrderItem[];
}

export const DeliveryItems = ({ items }: DeliveryItemsProps) => {
  return (
    <div className="space-y-2 mb-4 border-b border-stone-100 pb-4">
      {items.slice(0, 2).map((item) => (
        <div key={item.id} className="flex justify-between text-sm">
          <span className="text-stone-600 px-1">
            {item.quantity}x {item.name}
          </span>
          <span className="font-medium text-stone-900">
            Rp {(item.price * item.quantity).toLocaleString("id-ID")}
          </span>
        </div>
      ))}
      {items.length > 2 && (
        <p className="text-xs text-stone-400 italic px-1">
          + {items.length - 2} item lainnya
        </p>
      )}
    </div>
  );
};
