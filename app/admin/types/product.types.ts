import { Timestamp } from "firebase/firestore";

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  imageUrl: string;
  isActive: boolean;
  stock: number;
  createdAt?: Timestamp;
}

export interface ProductFormData {
  name: string;
  price: string;
  originalPrice: string;
  category: string;
  imageUrl: string;
  imageFile: File | null;
  stock: string;
}

export const INITIAL_FORM_DATA: ProductFormData = {
  name: "",
  price: "",
  originalPrice: "",
  category: "coffee",
  imageUrl: "",
  imageFile: null,
  stock: "",
};

export const CATEGORIES = [
  { id: "all", label: "Semua", icon: "Store" },
  { id: "coffee", label: "Coffee", icon: "Coffee" },
  { id: "non-coffee", label: "Non-Coffee", icon: "CupSoda" },
  { id: "food", label: "Makanan", icon: "UtensilsCrossed" },
] as const;
