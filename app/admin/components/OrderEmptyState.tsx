import { Store } from "lucide-react";

export const OrderEmptyState = () => (
  <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-stone-200">
    <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mb-4">
      <Store className="text-stone-300" size={32} />
    </div>
    <p className="text-stone-500 font-medium">Belum ada pesanan pickup</p>
  </div>
);
