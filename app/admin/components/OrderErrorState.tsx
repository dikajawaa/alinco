import { XCircle } from "lucide-react";

interface OrderErrorStateProps {
  error: string;
  onRetry: () => void;
}

export const OrderErrorState = ({ error, onRetry }: OrderErrorStateProps) => (
  <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
    <XCircle className="mx-auto text-red-500 mb-3" size={48} />
    <h2 className="text-lg font-bold text-red-900 mb-2">Terjadi Kesalahan</h2>
    <p className="text-red-700 mb-4">{error}</p>
    <button
      type="button"
      onClick={onRetry}
      className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
    >
      Muat Ulang
    </button>
  </div>
);
