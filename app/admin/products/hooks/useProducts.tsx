import { useState, useEffect } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { toast } from "sonner";
import { Product, ProductFormData } from "../../types/product.types";

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const productsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Product[];
        setProducts(productsData);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching products:", error);
        toast.error("Gagal memuat produk");
        setLoading(false);
      },
    );
    return () => unsubscribe();
  }, []);

  const addProduct = async (
    data: Omit<Product, "id" | "createdAt">,
  ): Promise<void> => {
    try {
      await addDoc(collection(db, "products"), {
        ...data,
        createdAt: serverTimestamp(),
      });
      toast.success("Produk berhasil ditambahkan");
    } catch (error) {
      console.error("Error adding product:", error);
      toast.error("Gagal menambahkan produk");
      throw error;
    }
  };

  const updateProduct = async (
    id: string,
    data: Partial<Product>,
  ): Promise<void> => {
    try {
      await updateDoc(doc(db, "products", id), {
        ...data,
        updatedAt: serverTimestamp(),
      });
      toast.success("Produk berhasil diperbarui");
    } catch (error) {
      console.error("Error updating product:", error);
      toast.error("Gagal memperbarui produk");
      throw error;
    }
  };

  const deleteProduct = async (id: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, "products", id));
      toast.success("Produk berhasil dihapus");
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Gagal menghapus produk");
      throw error;
    }
  };

  const toggleProductStatus = async (
    id: string,
    currentStatus: boolean,
  ): Promise<void> => {
    try {
      await updateDoc(doc(db, "products", id), {
        isActive: !currentStatus,
      });
      toast.success(`Produk ${currentStatus ? "dinonaktifkan" : "diaktifkan"}`);
    } catch (error) {
      console.error("Error toggling product status:", error);
      toast.error("Gagal mengubah status produk");
      throw error;
    }
  };

  return {
    products,
    loading,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductStatus,
  };
};
