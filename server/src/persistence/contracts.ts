import type {
  MenuItem,
  Order,
  OrderStatus,
  Session,
  User,
} from "../store.js";

export type OrderLineInput = { menuItemId: string; quantity: number };

// D2 F-07: staff price/stock update.
export type MenuItemInput = { name: string; description: string; category: string; price: number; stock: number };
export type MenuItemUpdate = Partial<MenuItemInput>;
export type SalesReport = {
  from: string;
  to: string;
  orderCount: number;
  revenue: number;
  topItems: { menuItemId: string; name: string; quantity: number; revenue: number }[];
  dailyTotals: { date: string; orderCount: number; revenue: number }[];
};

export type CreateOrderResult =
  | { success: true; order: Order }
  | { success: false; code: string; message: string };

export type CancelOrderResult =
  | { success: true; order: Order }
  | { success: false; code: string; message: string; statusHttp: number };

export type UpdateOrderStatusResult =
  | { success: true; order: Order }
  | { success: false; code: string; message: string };

export interface QuickOrderPersistence {
  findUserByEmail(email: string): Promise<User | undefined>;
  findUserById(id: string): Promise<User | undefined>;
  createSession(userId: string): Promise<Session>;
  getSession(token: string): Promise<{ session: Session; user: User } | undefined>;
  deleteSession(token: string): Promise<boolean>;
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItem(id: string): Promise<MenuItem | undefined>;
  createMenuItem(input: MenuItemInput): Promise<MenuItem>;
  updateMenuItem(id: string, changes: MenuItemUpdate): Promise<MenuItem | undefined>;
  deleteMenuItem(id: string): Promise<"deleted" | "not-found" | "in-use">;
  getSalesReport(from: string, to: string): Promise<SalesReport>;
  createOrder(customerId: string, items: OrderLineInput[]): Promise<CreateOrderResult>;
  getOrdersByCustomer(customerId: string): Promise<Order[]>;
  getAllOrders(): Promise<Order[]>;
  getOrderById(id: string): Promise<Order | undefined>;
  cancelOrder(orderId: string, customerId: string): Promise<CancelOrderResult>;
  updateOrderStatus(orderId: string, status: OrderStatus): Promise<UpdateOrderStatusResult>;
  checkReady(): Promise<void>;
}
