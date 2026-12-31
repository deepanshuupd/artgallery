import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import type { Product } from "@/types/product";
import { getProductImageUrls, normalizeImageMetadata } from "@/lib/product-image";
import { withoutSeparateDelivery } from "@/lib/keychain-delivery";
import { parcelGramsFor } from "@/lib/delivery";
import { withOffer } from "@/lib/shop-offer";
import { cleanListingText, cleanProductName } from "@/lib/catalogue-text";

const supabaseConfigured =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("YOUR_PROJECT_ID");

// The fallback JSON (used when Supabase isn't configured) may omit optional
// fields like `images`. Normalize it so consumers always receive a well-formed
// Product — in particular a non-undefined `images` array.
function normalizeProduct(raw: Partial<Product> & { image?: string }): Product {
  const images = getProductImageUrls(raw);

  return withoutSeparateDelivery({
    id: raw.id ?? "",
    slug: raw.slug,
    urlCategory: raw.urlCategory,
    inStock: raw.inStock,
    published: raw.published ?? true,
    name: cleanProductName(raw.name ?? ""),
    category: raw.category as Product["category"],
    description: cleanListingText(raw.description ?? ""),
    story: raw.story ?? "",
    price: raw.price ?? 0,
    originalPrice: raw.originalPrice,
    parcelGrams: parcelGramsFor(raw.parcelGrams, raw.slug),
    image: images[0] || "",
    images,
    imageMetadata: normalizeImageMetadata(raw.imageMetadata, images),
    featured: raw.featured ?? false,
    details: (raw.details ?? []).map(cleanListingText),
    whatsappMessage: raw.whatsappMessage ?? "",
  });
}

async function loadFallbackProducts(): Promise<Product[]> {
  const data = await import("@/data/products/products.json");
  return (data.default as Array<Partial<Product> & { image?: string }>).map(
    normalizeProduct
  );
}

// Map a Supabase DB row to the Product interface used by components
function mapRow(row: Record<string, unknown>): Product {
  const imageUrls = getProductImageUrls({
    image: typeof row.image_url === "string" ? row.image_url : "",
    images: Array.isArray(row.image_urls) ? row.image_urls : [],
  });

  return withoutSeparateDelivery({
    id: row.id as string,
    slug: typeof row.slug === "string" ? row.slug : undefined,
    urlCategory: typeof row.url_category === "string" ? row.url_category as Product["category"] : undefined,
    inStock: typeof row.is_available === "boolean" ? row.is_available : undefined,
    published: row.is_published !== false,
    name: cleanProductName(row.name as string),
    category: row.category as Product["category"],
    description: cleanListingText((row.description as string) ?? ""),
    story: (row.story as string) ?? "",
    price: row.price as number,
    originalPrice:
      row.original_price != null ? Number(row.original_price) : undefined,
    parcelGrams: parcelGramsFor(row.parcel_grams, typeof row.slug === "string" ? row.slug : ""),
    image: imageUrls[0] || "",
    images: imageUrls,
    imageMetadata: normalizeImageMetadata(row.image_metadata, imageUrls),
    featured: (row.is_featured as boolean) ?? false,
    details: ((row.details as string[]) ?? []).map(cleanListingText),
    whatsappMessage: (row.whatsapp_message as string) ?? "",
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : typeof row.created_at === "string" ? row.created_at : undefined,
  });
}

// Public catalog reads do not depend on the visitor's auth cookies. Cache them
// across requests so the homepage can be served as complete, stable HTML.
// Version the cached shape so new deployments cannot reuse old URL/stock data.
const getPublishedProducts = unstable_cache(async (): Promise<Product[]> => {
  const supabase = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error || !data) throw new Error("The product catalog could not be loaded.");
  return data.map(mapRow);
}, ["public-product-catalog", "stable-urls-stock-v6"], { revalidate: 60, tags: ["public-products"] });

export const getProducts = cache(async (): Promise<Product[]> => {
  const products = supabaseConfigured ? await getPublishedProducts() : await loadFallbackProducts();
  // Applied after the cache, so the offer starts and ends on time.
  return products.map(product => withOffer(product));
});

export const getProductById = cache(
  async (id: string): Promise<Product | undefined> => {
    if (!supabaseConfigured) {
      const products = await loadFallbackProducts();
      const product = products.find((p) => p.id === id);
      return product && withOffer(product);
    }

    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .eq("is_published", true)
      .single();

    if (error || !data) return undefined;
    return withOffer(mapRow(data));
  }
);

export async function getRelatedProducts(
  currentProductId: string,
  category: string,
): Promise<Product[]> {
  if (!supabaseConfigured) {
    const products = await loadFallbackProducts();
    return products.filter(
      (p) => p.id !== currentProductId && p.category === category,
    ).map(product => withOffer(product));
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("category", category)
    .neq("id", currentProductId)
    .eq("is_published", true)
    .limit(4);

  if (error || !data) return [];
  return data.map(row => withOffer(mapRow(row)));
}
