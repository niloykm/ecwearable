"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Check, Plus, X } from "lucide-react";
import { Product, ColorVariant } from "@/types/commerce";
import { useCommerceStore } from "@/store/useCommerceStore";
import { formatPrice, cn } from "@/lib/utils";
import { DEFAULT_PRODUCT_IMAGE, optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { SafeImage } from "@/components/ui/SafeImage";

function isFinePointer(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { isInWishlist, toggleWishlistProduct, addToCart, currency, toggleCart } = useCommerceStore();
  const isWishlisted = isInWishlist(product.id);

  const [activeColor, setActiveColor] = useState<ColorVariant>(
    product.colorVariants[0] || {
      colorName: product.primaryColor,
      colorHex: product.primaryColorHex,
      images: [],
    }
  );

  const [justAddedSize, setJustAddedSize] = useState<string | null>(null);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [hoverActivated, setHoverActivated] = useState<boolean>(false);
  const [isTouchQuickAddOpen, setIsTouchQuickAddOpen] = useState<boolean>(false);

  const primaryImage =
    activeColor.images?.[0] ||
    product.colorVariants?.[0]?.images?.[0] ||
    DEFAULT_PRODUCT_IMAGE;

  const hoverImage =
    activeColor.images?.[1] ||
    product.colorVariants?.[0]?.images?.[1] ||
    primaryImage;

  const hasAlternateAngle = hoverImage !== primaryImage;
  const isObjectItem =
    product.mainCategory === "ACCESSORIES" ||
    product.mainCategory === "WEARABLES" ||
    product.mainCategory === "FOOTWEAR";
  const imagePositionClass = isObjectItem ? "object-cover object-center" : "object-cover object-top";

  const handleQuickAdd = (e: React.MouseEvent, sizeLabel: string) => {
    e.preventDefault();
    e.stopPropagation();

    const selectedSize = product.sizes.find((s) => s.sizeLabel === sizeLabel) || product.sizes[0];
    addToCart(product, activeColor, selectedSize, 1);
    setJustAddedSize(sizeLabel);
    setIsTouchQuickAddOpen(false);
    toggleCart(true);

    setTimeout(() => {
      setJustAddedSize(null);
    }, 1200);
  };

  const handleColorChange = (e: React.MouseEvent, color: ColorVariant) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveColor(color);
  };

  const totalStock = product.sizes.reduce((acc, s) => acc + s.stock, 0);
  const isLowStock = totalStock > 0 && totalStock <= 12;

  // Single concise badge (prevents badge stacking clutter)
  const primaryBadge = isLowStock
    ? { label: "LOW STOCK", tone: "bg-orange-600 text-white" }
    : product.badge
    ? { label: product.badge, tone: "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950" }
    : product.isNewCollection
    ? { label: "NEW", tone: "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950" }
    : null;

  const savingsPercent =
    product.discountPrice && product.discountPrice < product.basePrice
      ? Math.round(((product.basePrice - product.discountPrice) / product.basePrice) * 100)
      : 0;

  return (
    <article className="group relative flex flex-col bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:shadow-sm">
      {/* Aspect 3:4 Image Frame with Smooth 240ms Layered Angle Swap */}
      <div
        className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800"
        onMouseEnter={() => {
          if (!isFinePointer()) return;
          setHoverActivated(true);
          setIsHovered(true);
        }}
        onMouseLeave={() => {
          if (!isFinePointer()) return;
          setIsHovered(false);
        }}
      >
        <Link href={`/product/${product.slug}`} className="block h-full w-full relative">
          <SafeImage
            src={optimizeCloudinaryUrl(primaryImage, {
              width: 800,
              height: 1067,
              quality: "auto:best",
            })}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            className={cn(
              imagePositionClass,
              "transition-transform duration-240 ease-editorial group-hover:scale-[1.025]"
            )}
          />
          {hasAlternateAngle && hoverActivated && (
            <SafeImage
              src={optimizeCloudinaryUrl(hoverImage, {
                width: 800,
                height: 1067,
                quality: "auto:best",
              })}
              alt={`${product.name} — alternate fit view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={cn(
                imagePositionClass,
                "transition-opacity duration-240 ease-editorial",
                isHovered ? "opacity-100" : "opacity-0"
              )}
            />
          )}
        </Link>

        {/* Single Primary Badge */}
        {primaryBadge && (
          <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
            <span
              className={cn(
                "inline-block px-2 py-0.5 text-[10px] font-mono tracking-wider uppercase font-semibold",
                primaryBadge.tone
              )}
            >
              {primaryBadge.label}
            </span>
          </div>
        )}

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlistProduct(product.id);
          }}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={isWishlisted}
          className={cn(
            "absolute top-2.5 right-2.5 z-30 p-2 transition-[transform,opacity] duration-180 ease-editorial active:scale-95 border rounded-sm max-lg:after:content-[''] max-lg:after:absolute max-lg:after:left-1/2 max-lg:after:top-1/2 max-lg:after:-translate-x-1/2 max-lg:after:-translate-y-1/2 max-lg:after:w-11 max-lg:after:h-11",
            isWishlisted
              ? "bg-zinc-950 text-white border-zinc-950"
              : "bg-white/95 text-zinc-800 border-zinc-200 hover:bg-zinc-950 hover:text-white dark:bg-zinc-900/90 dark:text-zinc-200 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
          )}
        >
          <Heart
            className={cn(
              "w-3.5 h-3.5 transition-transform duration-180 active:scale-75",
              isWishlisted && "fill-current text-red-500"
            )}
          />
        </button>

        {/* Touch Quick-Add Trigger (visible on touch/coarse-pointer viewports without altering desktop 3:4 frame) */}
        {!isTouchQuickAddOpen && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsTouchQuickAddOpen(true);
            }}
            aria-label={`Quick add size for ${product.name}`}
            aria-expanded={isTouchQuickAddOpen}
            className="[@media(hover:hover)_and_(pointer:fine)]:hidden absolute bottom-2.5 right-2.5 z-30 inline-flex items-center gap-1 px-2.5 py-1.5 bg-zinc-950/90 text-white text-[10px] font-mono uppercase tracking-wider font-semibold border border-zinc-800 rounded-sm backdrop-blur-sm active:scale-95 transition-transform duration-180 ease-editorial after:content-[''] after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:w-11 after:h-11"
          >
            <Plus className="w-3 h-3" />
            <span>Quick Add</span>
          </button>
        )}

        {/* Quick Add Size Drawer (Reveals smoothly on fine-pointer hover, keyboard focus-within, or touch toggle) */}
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 z-30 transition-transform duration-240 ease-editorial bg-zinc-950/95 backdrop-blur-md p-2.5 lg:p-3 text-white border-t border-zinc-800",
            isTouchQuickAddOpen
              ? "translate-y-0"
              : "translate-y-full lg:group-hover:translate-y-0 lg:group-focus-within:translate-y-0"
          )}
        >
          <p className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10px] tracking-wider uppercase text-zinc-300 font-sans font-semibold">
              Quick Add Size
            </span>{" "}
            <span className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-zinc-400 tabular-nums">
                {product.sizes.length} {product.sizes.length === 1 ? "Size" : "Sizes"}
              </span>
              {isTouchQuickAddOpen && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsTouchQuickAddOpen(false);
                  }}
                  aria-label="Close quick add sizes"
                  className="relative p-1 text-zinc-400 hover:text-white active:scale-95 transition-transform duration-180 after:content-[''] after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:w-11 after:h-11"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </span>
          </p>{" "}

          <div className="flex items-center justify-start gap-1.5 flex-wrap">
            {product.sizes.map((size, idx) => {
              const isSelected = justAddedSize === size.sizeLabel;
              const isOutOfStock = size.stock === 0;

              return (
                <React.Fragment key={size.sizeLabel}>
                  {idx > 0 && " "}
                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(e, size.sizeLabel)}
                    disabled={isOutOfStock}
                    className={cn(
                      "max-lg:min-w-[44px] max-lg:min-h-[44px] lg:min-w-[34px] lg:h-7 px-2 text-[10px] font-mono font-semibold transition-transform duration-180 ease-editorial active:scale-95 flex items-center justify-center border rounded-[2px]",
                      isOutOfStock
                        ? "border-zinc-800 text-zinc-500 line-through cursor-not-allowed bg-zinc-900/60"
                        : isSelected
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "border-zinc-700 bg-zinc-900 hover:bg-white hover:text-zinc-950 hover:border-white text-zinc-100"
                    )}
                    title={
                      isOutOfStock
                        ? `${size.sizeLabel} (Out of Stock)`
                        : `Quick add ${size.sizeLabel} (${size.stock} in stock)`
                    }
                  >
                    {isSelected ? <Check className="w-3 h-3 text-white" /> : size.sizeLabel}
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Info Footer */}
      <div className="flex-1 flex flex-col justify-between p-3.5 sm:p-4 gap-2">
        <div className="space-y-1.5">
          {/* Swatches & Fabric Spec */}
          <div className="flex items-center justify-between gap-2">
            {product.colorVariants.length > 1 ? (
              <div className="relative z-30 flex items-center gap-1.5" role="group" aria-label="Color variants">
                {product.colorVariants.map((c, idx) => (
                  <React.Fragment key={c.colorName}>
                    {idx > 0 && " "}
                    <button
                      type="button"
                      onClick={(e) => handleColorChange(e, c)}
                      onMouseEnter={(e) => {
                        if (isFinePointer()) handleColorChange(e, c);
                      }}
                      aria-label={`Select color ${c.colorName}`}
                      title={c.colorName}
                      className={cn(
                        "relative w-3.5 h-3.5 rounded-full border transition-[transform,opacity] duration-180 ease-editorial active:scale-95 max-lg:after:content-[''] max-lg:after:absolute max-lg:after:left-1/2 max-lg:after:top-1/2 max-lg:after:-translate-x-1/2 max-lg:after:-translate-y-1/2 max-lg:after:w-11 max-lg:after:h-11",
                        activeColor.colorName === c.colorName
                          ? "ring-1 ring-offset-1 ring-zinc-950 dark:ring-zinc-100 scale-110 border-zinc-400"
                          : "opacity-75 hover:opacity-100 border-zinc-300 dark:border-zinc-700"
                      )}
                      style={{ backgroundColor: c.colorHex }}
                    />
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <span className="text-[10px] tracking-wider uppercase text-zinc-600 dark:text-zinc-400 font-sans font-medium truncate">
                {product.primaryColor}
              </span>
            )}{" "}

            <span className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 tabular-nums whitespace-nowrap">
              {product.fabricWeightGsm ? `${product.fabricWeightGsm} GSM` : product.dressType}
            </span>
          </div>

          {/* Product Title */}
          <Link
            href={`/product/${product.slug}`}
            className="block font-sans text-xs sm:text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors line-clamp-1"
          >
            {product.name}
          </Link>

          {/* Subtitle */}
          <p className="text-[11px] text-zinc-600 dark:text-zinc-400 line-clamp-1 leading-snug">
            {product.subtitle}
          </p>
        </div>

        {/* Cleanly Spaced Pricing Row */}
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-2.5 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-mono text-xs sm:text-sm font-bold text-zinc-950 dark:text-zinc-50 tabular-nums whitespace-nowrap">
              {formatPrice(product.discountPrice || product.basePrice, currency)}
            </span>

            {product.discountPrice && product.discountPrice < product.basePrice && (
              <>
                {" "}
                <span className="font-mono text-[11px] text-zinc-500 line-through tabular-nums whitespace-nowrap">
                  {formatPrice(product.basePrice, currency)}
                </span>
              </>
            )}
          </div>

          {savingsPercent > 0 && (
            <>
              {" "}
              <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 tabular-nums whitespace-nowrap">
                SAVE {savingsPercent}%
              </span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
