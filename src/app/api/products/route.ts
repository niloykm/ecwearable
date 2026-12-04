import { NextRequest, NextResponse } from "next/server";
import { SEED_PRODUCTS } from "@/data/seedProducts";
import { Product } from "@/types/commerce";
import { isRequestAdminAuthenticated } from "@/lib/adminAuth";

export const runtime = "nodejs";

// In-memory runtime store for server handlers (local preview storage mode)
let serverProducts: Product[] = [...SEED_PRODUCTS];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const gender = searchParams.get("gender");
  const ageGroup = searchParams.get("ageGroup");
  const mainCategory = searchParams.get("mainCategory");
  const dressType = searchParams.get("dressType");
  const fabricType = searchParams.get("fabricType");
  const isNewCollection = searchParams.get("isNewCollection");
  const isTrending = searchParams.get("isTrending");
  const search = searchParams.get("search");

  let filtered = [...serverProducts];

  if (gender) {
    filtered = filtered.filter((p) => p.gender === gender);
  }
  if (ageGroup) {
    filtered = filtered.filter((p) => p.ageGroup === ageGroup);
  }
  if (mainCategory) {
    filtered = filtered.filter((p) => p.mainCategory === mainCategory);
  }
  if (dressType) {
    filtered = filtered.filter(
      (p) => p.dressType.toLowerCase() === dressType.toLowerCase()
    );
  }
  if (fabricType) {
    filtered = filtered.filter((p) =>
      p.fabricType.toLowerCase().includes(fabricType.toLowerCase())
    );
  }
  if (isNewCollection === "true") {
    filtered = filtered.filter((p) => p.isNewCollection);
  }
  if (isTrending === "true") {
    filtered = filtered.filter((p) => p.isTrending);
  }
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.dressType.toLowerCase().includes(q) ||
        p.fabricType.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({
    success: true,
    storageMode: "local-preview",
    total: filtered.length,
    products: filtered,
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

    const body = (await request.json()) as Partial<Product>;
    if (
      !body ||
      typeof body.name !== "string" ||
      !body.name.trim() ||
      typeof body.slug !== "string" ||
      !body.slug.trim() ||
      typeof body.dressType !== "string" ||
      !body.dressType.trim() ||
      typeof body.fabricType !== "string" ||
      !body.fabricType.trim() ||
      typeof body.mainCategory !== "string" ||
      typeof body.gender !== "string" ||
      typeof body.ageGroup !== "string" ||
      typeof body.basePrice !== "number" ||
      !Number.isFinite(body.basePrice) ||
      body.basePrice <= 0 ||
      !Array.isArray(body.colorVariants) ||
      body.colorVariants.length === 0 ||
      !Array.isArray(body.sizes) ||
      body.sizes.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Missing or invalid required product fields (name, slug, dressType, fabricType, mainCategory, gender, ageGroup, basePrice, colorVariants, sizes).",
        },
        { status: 400 }
      );
    }

    const newProduct = body as Product;
    serverProducts = [newProduct, ...serverProducts];

    return NextResponse.json({
      success: true,
      storageMode: "local-preview",
      product: newProduct,
    });
  } catch (error: unknown) {
    console.error("[API /products POST] Error creating product", error);
    return NextResponse.json(
      { success: false, error: "Failed to create product." },
      { status: 500 }
    );
  }
}
