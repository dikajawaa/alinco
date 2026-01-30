import { Coffee, Loader2, Trash2 } from "lucide-react";
import Modal from "../../components/ui/Modal";
import { Product } from "../types/product.types";

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  product: Product | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmationModal = ({
  isOpen,
  product,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteConfirmationModalProps) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Hapus Produk"
      description="Tindakan ini tidak dapat dibatalkan"
    >
      <div className="space-y-4">
        {product && (
          <div className="flex items-center gap-4 p-4 bg-red-50 rounded-xl border border-red-100">
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
              {/* Fix: Handle empty image URL to prevent browser warning */}
              {product.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-stone-100">
                  <Coffee className="text-stone-300" size={24} />
                </div>
              )}
            </div>
            <div>
              <h4 className="font-bold text-stone-900">{product.name}</h4>
              <p className="text-sm text-stone-500">
                Rp {product.price.toLocaleString("id-ID")}
              </p>
            </div>
          </div>
        )}

        <p className="text-stone-600 text-sm">
          Apakah Anda yakin ingin menghapus produk ini? Data produk akan dihapus
          permanen.
        </p>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 px-4 py-2.5 bg-stone-100 text-stone-700 rounded-xl font-bold hover:bg-stone-200 transition-colors cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isDeleting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Menghapus...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                Hapus
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};
