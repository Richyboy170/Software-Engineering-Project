import bcrypt from "bcryptjs";
import crypto from "crypto";
import { validateCancellation } from "./cancellation-window.js";
import type { MenuItemInput, MenuItemUpdate, SalesReport } from "./persistence/contracts.js";

export type UserRole = "CUSTOMER" | "STAFF";
export type OrderStatus = "PENDING" | "PREPARING" | "READY" | "COMPLETED" | "CANCELLED";

export interface User {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface Session {
  id: string;
  token: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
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
  createdAt: Date;
  updatedAt: Date;
}

class InMemoryStore {
  public users: Map<string, User> = new Map();
  public sessions: Map<string, Session> = new Map();
  public menuItems: Map<string, MenuItem> = new Map();
  public orders: Map<string, Order> = new Map();
  private orderCounter = 100;

  private generatePickupCode(): string {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    do {
      code = Array.from({ length: 4 }, () =>
        alphabet[crypto.randomInt(0, alphabet.length)]
      ).join("");
    } while (
      Array.from(this.orders.values()).some((order) => order.pickupCode === code)
    );
    return code;
  }

  constructor() {
    this.seedDefaultData();
  }

  public seedDefaultData() {
    this.users.clear();
    this.sessions.clear();
    this.menuItems.clear();
    this.orders.clear();
    this.orderCounter = 100;

    const salt = bcrypt.genSaltSync(10);
    const defaultHash = bcrypt.hashSync("Password123!", salt);

    // Seed Users
    const customer1: User = {
      id: "usr_cust_1",
      email: "customer@quickorder.local",
      fullName: "Patiharn Liangkobkit",
      passwordHash: defaultHash,
      role: "CUSTOMER",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const customer2: User = {
      id: "usr_cust_2",
      email: "customer2@quickorder.local",
      fullName: "Customer Two",
      passwordHash: defaultHash,
      role: "CUSTOMER",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const staff1: User = {
      id: "usr_staff_1",
      email: "staff@quickorder.local",
      fullName: "Tanakrit Sunthonwetchapong",
      passwordHash: defaultHash,
      role: "STAFF",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.set(customer1.id, customer1);
    this.users.set(customer2.id, customer2);
    this.users.set(staff1.id, staff1);

    // Seed Menu Items
    const items: MenuItem[] = [
      {
        id: "menu_01",
        name: "Classic Cheeseburger",
        description: "Grilled beef patty with melted cheddar, crisp lettuce, and special sauce",
        category: "Mains",
        price: 149.0,
        stock: 20,
        isAvailable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "menu_02",
        name: "Crispy Chicken Burger",
        description: "Golden fried chicken breast with spicy garlic mayo and pickled cabbage",
        category: "Mains",
        price: 139.0,
        stock: 15,
        isAvailable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "menu_03",
        name: "Truffle Parmesan Fries",
        description: "Hand-cut potato fries drizzled with aromatic truffle oil and aged parmesan",
        category: "Sides",
        price: 89.0,
        stock: 2, // low stock for boundary test
        isAvailable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "menu_04",
        name: "Iced Caramel Macchiato",
        description: "Freshly pulled espresso with velvety milk and rich salted caramel syrup",
        category: "Beverages",
        price: 75.0,
        stock: 30,
        isAvailable: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "menu_05",
        name: "Ceremonial Matcha Latte",
        description: "Japanese Uji matcha whisked with fresh milk and mild cane syrup",
        category: "Beverages",
        price: 70.0,
        stock: 0, // out of stock
        isAvailable: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    for (const item of items) {
      this.menuItems.set(item.id, item);
    }
  }

  // Auth Operations
  public findUserByEmail(email: string): User | undefined {
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === email.toLowerCase()) {
        return user;
      }
    }
    return undefined;
  }

  public findUserById(id: string): User | undefined {
    return this.users.get(id);
  }

  public createSession(userId: string): Session {
    const token = crypto.randomBytes(32).toString("hex");
    const session: Session = {
      id: "sess_" + crypto.randomUUID().slice(0, 8),
      token,
      userId,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      createdAt: new Date(),
    };
    this.sessions.set(token, session);
    return session;
  }

  public getSession(token: string): { session: Session; user: User } | undefined {
    const session = this.sessions.get(token);
    if (!session) return undefined;
    if (session.expiresAt < new Date()) {
      this.sessions.delete(token);
      return undefined;
    }
    const user = this.users.get(session.userId);
    if (!user) return undefined;
    return { session, user };
  }

  public deleteSession(token: string): boolean {
    return this.sessions.delete(token);
  }

  // Menu Operations
  public getMenuItems(): MenuItem[] {
    return Array.from(this.menuItems.values()).map((item) => ({
      ...item,
      isAvailable: item.stock > 0,
    }));
  }

  public getMenuItem(id: string): MenuItem | undefined {
    return this.menuItems.get(id);
  }

  public createMenuItem(input: MenuItemInput): MenuItem {
    const now = new Date();
    const item: MenuItem = { id: `menu_${crypto.randomUUID()}`, ...input, isAvailable: input.stock > 0, createdAt: now, updatedAt: now };
    this.menuItems.set(item.id, item);
    return { ...item };
  }

  // D2 F-07: staff price/stock update; availability follows stock.
  public updateMenuItem(id: string, changes: MenuItemUpdate): MenuItem | undefined {
    const item = this.menuItems.get(id);
    if (!item) return undefined;
    if (changes.price !== undefined) item.price = changes.price;
    if (changes.stock !== undefined) item.stock = changes.stock;
    if (changes.name !== undefined) item.name = changes.name;
    if (changes.description !== undefined) item.description = changes.description;
    if (changes.category !== undefined) item.category = changes.category;
    item.isAvailable = item.stock > 0;
    item.updatedAt = new Date();
    return { ...item };
  }

  public deleteMenuItem(id: string): "deleted" | "not-found" | "in-use" {
    if (!this.menuItems.has(id)) return "not-found";
    if (Array.from(this.orders.values()).some((order) => order.items.some((item) => item.menuItemId === id))) return "in-use";
    this.menuItems.delete(id);
    return "deleted";
  }

  public getSalesReport(from: string, to: string): SalesReport {
    const start = new Date(`${from}T00:00:00+07:00`).getTime();
    const end = new Date(`${to}T23:59:59.999+07:00`).getTime();
    const completed = Array.from(this.orders.values()).filter((order) => order.status === "COMPLETED" && order.updatedAt.getTime() >= start && order.updatedAt.getTime() <= end);
    const items = new Map<string, { menuItemId: string; name: string; quantity: number; revenue: number }>();
    const daily = new Map<string, { date: string; orderCount: number; revenue: number }>();
    for (const order of completed) {
      const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(order.updatedAt);
      const day = daily.get(date) ?? { date, orderCount: 0, revenue: 0 };
      day.orderCount += 1; day.revenue += order.totalPrice; daily.set(date, day);
      for (const line of order.items) {
        const item = items.get(line.menuItemId) ?? { menuItemId: line.menuItemId, name: line.name, quantity: 0, revenue: 0 };
        item.quantity += line.quantity; item.revenue += line.subtotal; items.set(line.menuItemId, item);
      }
    }
    const cursor = new Date(`${from}T00:00:00Z`);
    const last = new Date(`${to}T00:00:00Z`);
    while (cursor <= last) {
      const date = cursor.toISOString().slice(0, 10);
      if (!daily.has(date)) daily.set(date, { date, orderCount: 0, revenue: 0 });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    const round = (n: number) => Math.round(n * 100) / 100;
    return { from, to, orderCount: completed.length, revenue: round(completed.reduce((sum, order) => sum + order.totalPrice, 0)), topItems: Array.from(items.values()).map((item) => ({ ...item, revenue: round(item.revenue) })).sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue).slice(0, 5), dailyTotals: Array.from(daily.values()).map((day) => ({ ...day, revenue: round(day.revenue) })).sort((a, b) => a.date.localeCompare(b.date)) };
  }

  // Order Operations
  public createOrder(
    customerId: string,
    rawItems: { menuItemId: string; quantity: number }[]
  ): { success: true; order: Order } | { success: false; code: string; message: string } {
    // BR-01: Order must contain at least 1 line item with positive quantity
    if (!rawItems || rawItems.length === 0) {
      return {
        success: false,
        code: "INVALID_ITEMS",
        message: "Order must contain at least one item.",
      };
    }

    for (const item of rawItems) {
      if (!item.quantity || !Number.isInteger(item.quantity) || item.quantity <= 0) {
        return {
          success: false,
          code: "INVALID_QUANTITY",
          message: "Item quantity must be an integer greater than 0.",
        };
      }
    }

    // BR-02: Check stock availability inside atomic check
    for (const item of rawItems) {
      const menuItem = this.menuItems.get(item.menuItemId);
      if (!menuItem) {
        return {
          success: false,
          code: "ITEM_NOT_FOUND",
          message: `Menu item '${item.menuItemId}' does not exist.`,
        };
      }
      if (menuItem.stock < item.quantity) {
        return {
          success: false,
          code: "INSUFFICIENT_STOCK",
          message: `Requested quantity for '${menuItem.name}' (${item.quantity}) exceeds available stock (${menuItem.stock}).`,
        };
      }
    }

    // Atomic deduction and order item creation
    this.orderCounter++;
    const orderId = "ord_" + this.orderCounter;
    const orderNumber = "QO-" + this.orderCounter;
    const orderItems: OrderItem[] = [];
    let totalPrice = 0;

    for (const item of rawItems) {
      const menuItem = this.menuItems.get(item.menuItemId)!;
      menuItem.stock -= item.quantity;
      menuItem.isAvailable = menuItem.stock > 0;
      menuItem.updatedAt = new Date();

      // BR-03: Server-authoritative price calculation
      const unitPrice = menuItem.price;
      const subtotal = Math.round(unitPrice * item.quantity * 100) / 100;
      totalPrice += subtotal;

      orderItems.push({
        id: "item_" + crypto.randomUUID().slice(0, 8),
        orderId,
        menuItemId: menuItem.id,
        name: menuItem.name,
        quantity: item.quantity,
        unitPrice,
        subtotal,
      });
    }

    const order: Order = {
      id: orderId,
      orderNumber,
      pickupCode: this.generatePickupCode(),
      customerId,
      status: "PENDING",
      totalPrice: Math.round(totalPrice * 100) / 100,
      items: orderItems,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.orders.set(orderId, order);
    return { success: true, order };
  }

  public getOrdersByCustomer(customerId: string): Order[] {
    const list: Order[] = [];
    for (const order of this.orders.values()) {
      if (order.customerId === customerId) {
        list.push(order);
      }
    }
    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  public getAllOrders(): Order[] {
    return Array.from(this.orders.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  public getOrderById(id: string): Order | undefined {
    return this.orders.get(id);
  }

  // BR-05 v1.1 (CR-01): Cancellation allowed only when PENDING and within 5 minutes
  public cancelOrder(
    orderId: string,
    customerId: string
  ): { success: true; order: Order } | { success: false; code: string; message: string; statusHttp: number } {
    const order = this.orders.get(orderId);
    const validation = validateCancellation(order, customerId);
    if (!validation.success) return validation;
    if (!order) return { success: false, code: "NOT_FOUND", message: "Order not found.", statusHttp: 404 };

    // Restore stock
    for (const item of order.items) {
      const menuItem = this.menuItems.get(item.menuItemId);
      if (menuItem) {
        menuItem.stock += item.quantity;
        menuItem.isAvailable = menuItem.stock > 0;
      }
    }

    order.status = "CANCELLED";
    order.updatedAt = new Date();
    return { success: true, order };
  }

  // BR-06: Status progression by Staff
  public updateOrderStatus(
    orderId: string,
    newStatus: OrderStatus
  ): { success: true; order: Order } | { success: false; code: string; message: string } {
    const order = this.orders.get(orderId);
    if (!order) {
      return { success: false, code: "NOT_FOUND", message: "Order not found." };
    }

    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      PENDING: ["PREPARING", "CANCELLED"],
      PREPARING: ["READY", "CANCELLED"],
      READY: ["COMPLETED"],
      COMPLETED: [],
      CANCELLED: [],
    };

    const allowed = validTransitions[order.status] || [];
    if (!allowed.includes(newStatus)) {
      return {
        success: false,
        code: "INVALID_TRANSITION",
        message: `Cannot transition order status from '${order.status}' to '${newStatus}'.`,
      };
    }

    order.status = newStatus;
    order.updatedAt = new Date();
    return { success: true, order };
  }
}

export const store = new InMemoryStore();
