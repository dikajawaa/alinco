import { Timestamp } from "firebase/firestore";

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  note?: string;
}

export type OrderStatus =
  | "new"
  | "processing"
  | "ready"
  | "completed"
  | "cancelled";

export type OrderType = "pickup" | "delivery";

export interface Order {
  id: string;
  customerName: string;
  orderType: OrderType;
  address?: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: Timestamp;
  customerPhone?: string;
  cancelledAt?: Timestamp;
  cancellationReason?: string;
  updatedAt?: Timestamp;
}

export interface OrderFilters {
  searchTerm: string;
  statusFilter: string;
}
