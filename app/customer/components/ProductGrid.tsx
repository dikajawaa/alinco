"use client";

import { Plus, Coffee } from "lucide-react";
import { useMemo, useState } from "react";

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  isActive: boolean;
  stock: number;
  originalPrice?: number;
}

interface ProductGridProps {
  products: Product[];
  loading: boolean;
  onAddToCart: (product: Product) => void;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

function ProductCard({ product, onAddToCart }: Readonly<ProductCardProps>) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  const isSoldOut = !product.stock || product.stock <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isSoldOut) {
      onAddToCart(product);
    }
  };

  const ariaLabel = isSoldOut
    ? `${product.name} - Habis`
    : `${product.name} - Rp ${product.price.toLocaleString("id-ID")}`;

  return (
    <article
      className={`bg-white rounded-[1.5rem] p-3 shadow-sm border border-stone-100 transition-all duration-300 relative
        ${isSoldOut ? "opacity-60 grayscale" : "hover:shadow-lg hover:-translate-y-1"}`}
      aria-label={ariaLabel}
    >
      {/* Image Container */}
      <div className="aspect-square rounded-2xl overflow-hidden mb-3 relative bg-stone-50">
        {product.imageUrl && !imageError ? (
          <>
            {/* Loading Skeleton */}
            {imageLoading && (
              <div className="absolute inset-0 bg-stone-200 animate-pulse" />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.imageUrl}
              alt={product.name}
              className={`w-full h-full object-cover transition-all duration-500 ${
                imageLoading ? "opacity-0" : "opacity-100 group-hover:scale-110"
              }`}
              onLoad={() => setImageLoading(false)}
              onError={() => {
                setImageError(true);
                setImageLoading(false);
              }}
              loading="lazy"
            />
          </>
        ) : (
          // Fallback Icon
          <div className="w-full h-full flex items-center justify-center text-stone-300">
            <Coffee size={32} aria-hidden="true" />
          </div>
        )}

        {isSoldOut && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
            <output className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-lg block">
              Habis
            </output>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div>
        <h3 className="font-bold text-stone-800 text-sm leading-snug line-clamp-2 mb-1 min-h-[2.5rem]">
          {product.name}
        </h3>

        <div className="flex items-center justify-between mt-2">
          <div className="flex flex-col">
              {/* Discount Logic - hanya tampil jika > 0 dan > harga jual */}
              {product.originalPrice != null && product.originalPrice > 0 && product.originalPrice > product.price && (
                  <span className="text-[10px] text-stone-400 line-through decoration-red-400 decoration-1">
    Rp {product.originalPrice.toLocaleString("id-ID")}
  </span>
              )}
            <p className="font-bold text-amber-700 text-sm">
              Rp {product.price.toLocaleString("id-ID")}
            </p>
            {/* Stock Info */}
            {!isSoldOut && (
              <span
                className="text-[10px] text-stone-400 font-medium"
                aria-label={`Tersisa ${product.stock} stok`}
              >
                Stok: {product.stock}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isSoldOut}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 disabled:cursor-not-allowed cursor-pointer
              ${
                isSoldOut
                  ? "bg-stone-200 text-stone-400"
                  : "bg-stone-900 text-white hover:bg-stone-800 shadow-sm hover:shadow-md"
              }`}
            aria-label={
              isSoldOut
                ? `${product.name} habis`
                : `Tambah ${product.name} ke keranjang`
            }
          >
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function ProductGrid({
  products,
  loading,
  onAddToCart,
}: Readonly<ProductGridProps>) {
  // useMemo for sorted products (in-stock first)
  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => {
      const aInStock = a.stock > 0;
      const bInStock = b.stock > 0;

      // In-stock products first
      if (aInStock && !bInStock) return -1;
      if (!aInStock && bInStock) return 1;

      // Both in-stock or both sold out: maintain original order
      return 0;
    });
  }, [products]);

  if (loading) {
    return (
      <output
        className="grid grid-cols-2 gap-4 px-4 pb-24 block"
        aria-label="Memuat produk"
      >
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-4 h-64 animate-pulse"
            aria-hidden="true"
          >
            <div className="w-full h-32 bg-stone-200 rounded-xl mb-3" />
            <div className="h-4 bg-stone-200 rounded w-3/4 mb-2" />
            <div className="h-4 bg-stone-200 rounded w-1/2" />
          </div>
        ))}
      </output>
    );
  }

  // Empty State
  if (!loading && products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mb-4 text-stone-300">
          <Coffee size={32} aria-hidden="true" />
        </div>
        <p className="text-stone-500 font-medium">
          Menu belum tersedia saat ini.
        </p>
      </div>
    );
  }

  return (
    <ul
      className="grid grid-cols-2 gap-4 px-4 pb-32 list-none"
      aria-label="Daftar produk"
    >
      {sortedProducts.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} onAddToCart={onAddToCart} />
        </li>
      ))}
    </ul>
  );
}
