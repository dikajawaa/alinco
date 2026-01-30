"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { useProducts } from "./hooks/useProducts";
import { useProductForm } from "./hooks/useProductForm";
import { ProductFilters } from "../components/ProductFilters";
import { ProductGrid } from "../components/ProductGrid";
import { ProductForm } from "../components/ProductForm";
import { DeleteConfirmationModal } from "../components/DeleteConfirmationModal";
import { Product } from "../types/product.types";

export default function ProductsPage() {
  const {
    products,
    loading,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductStatus,
  } = useProducts();

  const productForm = useProductForm();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filter products with useMemo
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory =
        activeTab === "all" || product.category === activeTab;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, activeTab]);

  // Handlers
  const handleEdit = (product: Product) => {
    productForm.setEditMode(product);
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    productForm.resetForm();
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    productForm.resetForm();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = productForm.validateForm();
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    productForm.setIsSubmitting(true);

    try {
      let finalImageUrl = productForm.formData.imageUrl;

      // Upload new image if exists
      if (productForm.imageUpload.imageFile) {
        const uploadedUrl = await productForm.imageUpload.uploadImage();
        if (!uploadedUrl) {
          productForm.setIsSubmitting(false);
          return;
        }
        finalImageUrl = uploadedUrl;
      }

      const productData = {
        name: productForm.formData.name,
        price: Number(productForm.formData.price),
        originalPrice: productForm.formData.originalPrice
          ? Number(productForm.formData.originalPrice)
          : 0,
        category: productForm.formData.category,
        imageUrl: finalImageUrl,
        stock: Number(productForm.formData.stock),
        isActive: true,
      };

      if (productForm.editingId) {
        await updateProduct(productForm.editingId, productData);
      } else {
        await addProduct(productData);
      }

      setIsModalOpen(false);
      productForm.resetForm();
    } catch (error) {
      console.error("Error saving product:", error);
    } finally {
      productForm.setIsSubmitting(false);
    }
  };

  const handleOpenDeleteModal = (product: Product) => {
    setProductToDelete(product);
    setDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setDeleteModalOpen(false);
    setProductToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;

    setIsDeleting(true);
    try {
      await deleteProduct(productToDelete.id);
      handleCloseDeleteModal();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="px-6 pt-2 pb-32 max-w-7xl mx-auto">
      <ProductFilters
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onAddClick={handleOpenAddModal}
      />

      <ProductGrid
        products={filteredProducts}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleOpenDeleteModal}
        onToggleStatus={toggleProductStatus}
      />

      <ProductForm
        isOpen={isModalOpen}
        isEditing={!!productForm.editingId}
        isSubmitting={productForm.isSubmitting}
        formData={productForm.formData}
        imagePreview={productForm.imageUpload.imagePreview}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        onFieldChange={productForm.updateField}
        onFileChange={productForm.imageUpload.handleFileSelect}
        onRemoveImage={productForm.imageUpload.resetImage}
      />

      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        product={productToDelete}
        isDeleting={isDeleting}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
