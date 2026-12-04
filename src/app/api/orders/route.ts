import { NextRequest, NextResponse } from "next/server";
import { Order } from "@/types/commerce";
import { isRequestAdminAuthenticated } from "@/lib/adminAuth";

export const runtime = "nodejs";

let serverOrders: Order[] = [];

export async function GET(request: NextRequest) {
  const authenticated = await isRequestAdminAuthenticated(request);
  if (!authenticated) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin sign-in required." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    success: true,
    storageMode: "local-preview",
    orders: serverOrders,
  });
}

export async function POST(request: NextRequest) {
  try {
    const authenticated = await isRequestAdminAuthenticated(request);
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin sign-in required." },
        { status: 401 }
      );
    }

    const orderData = (await request.json()) as Partial<Order>;

    if (
      !orderData ||
      !Array.isArray(orderData.items) ||
      orderData.items.length === 0 ||
      !orderData.customer ||
      typeof orderData.customer.fullName !== "string" ||
      !orderData.customer.fullName.trim() ||
      typeof orderData.customer.email !== "string" ||
      !orderData.customer.email.trim() ||
      typeof orderData.customer.phone !== "string" ||
      !orderData.customer.phone.trim() ||
      typeof orderData.customer.address !== "string" ||
      !orderData.customer.address.trim() ||
      typeof orderData.subtotal !== "number" ||
      !Number.isFinite(orderData.subtotal) ||
      orderData.subtotal < 0 ||
      typeof orderData.shippingFee !== "number" ||
      !Number.isFinite(orderData.shippingFee) ||
      orderData.shippingFee < 0 ||
      typeof orderData.total !== "number" ||
      !Number.isFinite(orderData.total) ||
      orderData.total < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid order payload. Non-empty items, customer contact/address details, and valid totals are required.",
        },
        { status: 400 }
      );
    }

    const now = new Date();
    const newOrder: Order = {
      ...(orderData as Omit<Order, "id" | "orderNumber" | "createdAt" | "timeline">),
      id: `ord-${Date.now()}`,
      orderNumber: `ECW-${now.getFullYear().toString().slice(-2)}${(now.getMonth() + 1)
        .toString()
        .padStart(2, "0")}-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: now.toISOString(),
      estimatedDelivery:
        orderData.estimatedDelivery ||
        new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      timeline: [
        {
          status: orderData.orderStatus || "CONFIRMED",
          timestamp: now.toISOString(),
          note: "Order registered in server fulfillment ledger.",
        },
      ],
    };

    serverOrders = [newOrder, ...serverOrders];

    return NextResponse.json({
      success: true,
      storageMode: "local-preview",
      order: newOrder,
    });
  } catch (error: unknown) {
    console.error("[API /orders POST] Error processing order", error);
    return NextResponse.json(
      { success: false, error: "Failed to process order." },
      { status: 500 }
    );
  }
}
