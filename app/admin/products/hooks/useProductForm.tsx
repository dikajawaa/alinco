import { useState } from "react";
import {
  ProductFormData,
  INITIAL_FORM_DATA,
  Product,
} from "../../types/product.types";
import { validatePrices } from "../../utils/price.utils";
import { useImageUpload } from "./useImageUpload";

export const useProductForm = () => {
  const [formData, setFormData] = useState<ProductFormData>(INITIAL_FORM_DATA);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const imageUpload = useImageUpload();

  const setEditMode = (product: Product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      price: product.price.toString(),
      originalPrice:
        product.originalPrice && product.originalPrice > 0
          ? product.originalPrice.toString()
          : "",
      category: product.category,
      imageUrl: product.imageUrl,
      imageFile: null,
      stock: product.stock.toString(),
    });
    imageUpload.setExistingImage(product.imageUrl);
  };

  const resetForm = () => {
    setFormData(INITIAL_FORM_DATA);
    setEditingId(null);
    imageUpload.resetImage();
  };

  const updateField = (field: keyof ProductFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = (): { valid: boolean; error?: string } => {
    const price = Number(formData.price);
    const originalPrice = formData.originalPrice
      ? Number(formData.originalPrice)
      : 0;

    return validatePrices(price, originalPrice);
  };

  return {
    formData,
    editingId,
    isSubmitting,
    setIsSubmitting,
    setEditMode,
    resetForm,
    updateField,
    validateForm,
    imageUpload,
  };
};
