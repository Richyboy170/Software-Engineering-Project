export type UserRole = "CUSTOMER" | "STAFF";
export type OrderStatus = "PENDING" | "PREPARING" | "READY" | "COMPLETED" | "CANCELLED";

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  isAvailable: boolean;
}

export type MenuItemInput = Pick<MenuItem, "name" | "description" | "category" | "price" | "stock">;
export interface SalesReport {
  from: string; to: string; orderCount: number; revenue: number;
  topItems: { menuItemId: string; name: string; quantity: number; revenue: number }[];
  dailyTotals: { date: string; orderCount: number; revenue: number }[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  pickupCode: string;
  customerId: string;
  status: OrderStatus;
  totalPrice: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}
