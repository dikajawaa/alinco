import { Loader2, UploadCloud, X } from "lucide-react";
import { useCallback } from "react";
import Modal from "../../components/ui/Modal";
import { CategoryDropdown } from "../products/CategoryDropdown";
import { ProductFormData } from "../types/product.types";
import { formatPrice, parsePrice } from "../utils/price.utils";

interface ProductFormProps {
  isOpen: boolean;
  isEditing: boolean;
  isSubmitting: boolean;
  formData: ProductFormData;
  imagePreview: string | null;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onFieldChange: (field: keyof ProductFormData, value: string) => void;
  onFileChange: (file: File | null) => void;
  onRemoveImage: () => void;
}

export const ProductForm = ({
  isOpen,
  isEditing,
  isSubmitting,
  formData,
  imagePreview,
  onClose,
  onSubmit,
  onFieldChange,
  onFileChange,
  onRemoveImage,
}: ProductFormProps) => {
  const handleCategoryChange = useCallback(
    (value: string) => {
      onFieldChange("category", value);
    },
    [onFieldChange],
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onFileChange(file);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Produk" : "Tambah Produk Baru"}
      description="Lengkapi informasi detail produk"
    >
      <form onSubmit={onSubmit} className="space-y-4 pt-2">
        {/* Name & Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="product-name"
              className="block text-sm font-bold text-stone-700 mb-1"
            >
              Nama Produk
            </label>
            <input
              id="product-name"
              required
              type="text"
              placeholder="Ex: Kopi Gula Aren"
              value={formData.name}
              onChange={(e) => onFieldChange("name", e.target.value)}
              className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none font-medium text-stone-900"
            />
          </div>
          <div>
            <label
              htmlFor="product-category"
              className="block text-sm font-bold text-stone-700 mb-1"
            >
              Kategori
            </label>
            <div className="relative" id="product-category">
              <CategoryDropdown
                value={formData.category}
                onChange={handleCategoryChange}
              />
            </div>
          </div>
        </div>

        {/* Price & Discount */}
        <div className="grid grid-cols-2 gap-4 bg-amber-50/50 p-4 rounded-xl border border-amber-100">
          <div>
            <label
              htmlFor="product-price"
              className="block text-sm font-bold text-stone-700 mb-1"
            >
              Harga Jual (Fix)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-sm">
                Rp
              </span>
              <input
                id="product-price"
                required
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={formatPrice(formData.price)}
                onChange={(e) =>
                  onFieldChange("price", parsePrice(e.target.value))
                }
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none font-bold text-amber-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="product-original-price"
              className="block text-sm font-bold text-stone-500 mb-1 flex items-center gap-1"
            >
              Harga Normal{" "}
              <span className="text-[10px] bg-stone-200 px-1.5 rounded text-stone-500">
                Coret
              </span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-sm">
                Rp
              </span>
              <input
                id="product-original-price"
                type="text"
                inputMode="numeric"
                placeholder="Opsional"
                value={formatPrice(formData.originalPrice)}
                onChange={(e) =>
                  onFieldChange("originalPrice", parsePrice(e.target.value))
                }
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-stone-200/60 rounded-xl focus:ring-2 focus:ring-stone-400 outline-none font-medium text-stone-500 line-through decoration-stone-300"
              />
            </div>
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <span className="block text-sm font-bold text-stone-700 mb-1">
            Foto Produk
          </span>

          {imagePreview ? (
            <div className="relative w-full h-48 bg-stone-100 rounded-xl overflow-hidden group border border-stone-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={onRemoveImage}
                className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-red-500 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <label
              htmlFor="product-image"
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-stone-300 border-dashed rounded-xl cursor-pointer bg-stone-50 hover:bg-stone-100 transition-colors"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <UploadCloud className="w-8 h-8 mb-2 text-stone-400" />
                <p className="text-sm text-stone-500 font-medium">
                  Klik untuk upload gambar
                </p>
                <p className="text-xs text-stone-400">PNG, JPG (Max. 2MB)</p>
              </div>
              <input
                id="product-image"
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileInput}
              />
            </label>
          )}
        </div>

        {/* Stock */}
        <div>
          <label
            htmlFor="product-stock"
            className="block text-sm font-bold text-stone-700 mb-1"
          >
            Stok Awal
          </label>
          <input
            id="product-stock"
            required
            type="number"
            min="0"
            placeholder="0"
            value={formData.stock}
            onChange={(e) => onFieldChange("stock", e.target.value)}
            className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none font-medium text-stone-900"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-stone-900 text-white py-3.5 rounded-xl font-bold mt-4 hover:bg-stone-800 transition-colors shadow-lg active:scale-95 disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? (
            <Loader2 className="animate-spin mx-auto" />
          ) : isEditing ? (
            "Simpan Perubahan"
          ) : (
            "Tambah Produk"
          )}
        </button>
      </form>
    </Modal>
  );
};
