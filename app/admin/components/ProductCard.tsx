import Image from "next/image";
import { Edit, Trash2, Power, Coffee } from "lucide-react";
import { Product } from "../types/product.types";

interface ProductCardProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onToggleStatus: (id: string, currentStatus: boolean) => void;
}

export const ProductCard = ({
  product,
  onEdit,
  onDelete,
  onToggleStatus,
}: ProductCardProps) => {
  const isInactive = !product.isActive;
  const hasDiscount =
    (product.originalPrice ?? 0) > 0 &&
    (product.originalPrice ?? 0) > product.price;

  return (
    <div
      className={`bg-white rounded-2xl p-4 border group ${
        isInactive
          ? "border-stone-100 opacity-60 grayscale"
          : "border-stone-100 hover:border-amber-200 hover:shadow-lg"
      }`}
    >
      {/* Image Section */}
      <div className="aspect-square relative rounded-xl overflow-hidden mb-4 bg-stone-100 flex items-center justify-center">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <Coffee className="text-stone-300" size={48} strokeWidth={1.5} />
        )}
        <div className="absolute top-2 right-2 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-medium text-white/90 border border-white/10 z-10">
          Stok: {product.stock}
        </div>
      </div>

      {/* Info Section */}
      <div className="space-y-3">
        <div className="flex justify-between items-start gap-2">
          <div>
            <h3 className="font-bold text-lg text-stone-800 line-clamp-1">
              {product.name}
            </h3>
            <p className="text-stone-500 text-xs font-medium uppercase tracking-wider mt-0.5">
              {product.category}
            </p>
          </div>

          {/* Price Block */}
          <div className="text-right">
            {hasDiscount && (
              <p className="text-xs text-stone-400 line-through decoration-red-400 decoration-1">
                Rp {(product.originalPrice ?? 0).toLocaleString("id-ID")}
              </p>
            )}
            <p className="text-amber-600 font-bold">
              Rp {product.price.toLocaleString("id-ID")}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-3 border-t border-stone-50">
          <button
            onClick={() => onToggleStatus(product.id, product.isActive)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              product.isActive
                ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-100/50"
                : "bg-stone-50 border-stone-200 text-stone-400 hover:bg-stone-100 hover:text-stone-600"
            }`}
            type="button"
          >
            <Power
              size={14}
              className={product.isActive ? "stroke-[3px]" : ""}
            />
            {product.isActive ? "AKTIF" : "NONAKTIF"}
          </button>
          <button
            onClick={() => onEdit(product)}
            className="p-2 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
            type="button"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={() => onDelete(product)}
            className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
            type="button"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
