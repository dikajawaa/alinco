import { Clock, ShoppingBag } from "lucide-react";
import { Timestamp } from "firebase/firestore";
import { OrderItem } from "../types/order.types";

interface OrderDetailsProps {
  orderId: string;
  items: OrderItem[];
  totalAmount: number;
  createdAt: Timestamp | undefined;
  formatDate: (timestamp: Timestamp | undefined) => string;
  children: React.ReactNode; // For action buttons
}

export const OrderDetails = ({
  orderId,
  items,
  totalAmount,
  createdAt,
  formatDate,
  children,
}: OrderDetailsProps) => {
  return (
    <section
      id={`order-details-${orderId}`}
      className="px-5 pb-5 pt-0 border-t border-stone-100 animate-in slide-in-from-top-2 duration-200"
      aria-label={`Detail pesanan ${orderId}`}
    >
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Order Items */}
        <div>
          <h4 className="text-sm font-bold text-stone-900 mb-3 flex items-center gap-2">
            <ShoppingBag size={16} className="text-stone-400" />
            Detail Pesanan
          </h4>
          <div className="space-y-3 bg-stone-50 p-4 rounded-xl border border-stone-100">
            {items.map((item, idx) => (
              <div
                key={`${orderId}-${item.id}-${idx}`}
                className="flex justify-between text-sm"
              >
                <div className="flex gap-3">
                  <span className="font-bold text-stone-900 w-6">
                    {item.quantity}x
                  </span>
                  <div className="flex flex-col">
                    <span className="text-stone-700 font-medium">
                      {item.name}
                    </span>
                    {item.note && (
                      <span className="text-xs text-amber-600 italic">
                        &ldquo;{item.note}&rdquo;
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-stone-500">
                  Rp {(item.price * item.quantity).toLocaleString("id-ID")}
                </span>
              </div>
            ))}
            <div className="border-t border-stone-200 pt-3 flex justify-between font-bold text-stone-900 mt-2">
              <span>Total</span>
              <span>Rp {totalAmount.toLocaleString("id-ID")}</span>
            </div>
          </div>
        </div>

        {/* Time & Actions */}
        <div className="flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-stone-900 mb-3 flex items-center gap-2">
              <Clock size={16} className="text-stone-400" /> Waktu Pesanan
            </h4>
            <p className="text-sm text-stone-600">{formatDate(createdAt)}</p>
          </div>

          <div className="mt-6">{children}</div>
        </div>
      </div>
    </section>
  );
};
