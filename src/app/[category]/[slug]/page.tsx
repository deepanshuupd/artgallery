import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import { ProductDetailView } from "@/components/products/product-detail-view";
import { ProductCard } from "@/components/products/product-card";
import { getCategoryPath, getProductPath, getProductByPublicSlug, getRenamedProductPath } from "@/lib/catalog";
import { getProducts } from "@/lib/products";
import { pageMetadata, returnPolicySchema } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { getProductImage } from "@/lib/product-image";
import { getProductImageObjects } from "@/lib/product-image-schema";
import { selectRelatedProducts } from "@/lib/related-products";
import { getProductGiftContext } from "@/lib/gift-contexts";
import forest from "@/components/products/forest-storefront.module.css";
import guideStyles from "@/components/products/collection-guide.module.css";
import { includedDelivery, shownPrice } from "@/lib/keychain-delivery";
import { deliveryFor, parcelTotal } from "@/lib/delivery";
import { shopOffer } from "@/lib/shop-offer";
import { checkoutEnabled } from "@/data/shop-ordering";
import { productSearchSnippets } from "@/data/search-snippets";
import { productHeritage } from "@/data/product-heritage";
import { ProductHeritage } from "@/components/products/product-heritage";
import { productBuyingNotes } from "@/data/product-buying-notes";
import { ProductBuyingNotes } from "@/components/products/product-buying-notes";
import { getListingSize, isDrawable } from "@/lib/product-size";
import { productShapes } from "@/data/product-shapes";
import { ScaleDrawing } from "@/components/products/scale-drawing";

export const dynamic = "force-dynamic";

type ProductDetailsPageProps = {
  params: Promise<{
    category: string;
    slug: string;
  }>;
};

async function findProduct({ params }: ProductDetailsPageProps) {
  const [{ category, slug }, products] = await Promise.all([params, getProducts()]);
  const product = getProductByPublicSlug(products, category, slug);
  if (!product) {
    const renamedPath = getRenamedProductPath(products, category, slug);
    if (renamedPath) permanentRedirect(renamedPath);
  }
  return { product, products };
}

export async function generateMetadata(
  props: ProductDetailsPageProps,
): Promise<Metadata> {
  const { product } = await findProduct(props);

  if (!product) return { title: "Product not found", robots: { index: false } };

  const image = getProductImage(product);
  // Search engines keep a description for weeks, so it quotes the usual price, not a three-day offer.
  const snippet = product.slug ? productSearchSnippets[product.slug] : undefined;
  return pageMetadata({ title: snippet?.title ?? product.name.trim(), description: snippet?.description({ ...product, price: product.usualPrice ?? product.price }) || product.description.trim() || `${product.name.trim()}. ${product.details.join(" ") || "View photos, price and product details, and enquire with Sneha at KumaonRang, Pithoragarh."}`, path: getProductPath(product), image: image.src || undefined, imageAlt: image.alt, imageWidth: image.width, imageHeight: image.height });
}

export default async function ProductDetailsPage(props: ProductDetailsPageProps) {
  const { product, products } = await findProduct(props);
  if (!product) notFound();

  const url = `${getSiteUrl()}${getProductPath(product)}`;
  const images = getProductImageObjects(product, getSiteUrl());
  const related = selectRelatedProducts(product, products);
  const giftContext = getProductGiftContext(product, products);
  const isAipan = /aipan/i.test(`${product.name} ${product.description}`);
  const isGolu = /golu/i.test(product.name);
  const isRegional = isAipan || isGolu || /pahadi|kumaon|uttarakhand/i.test(product.name);
  const heritage = product.slug ? productHeritage[product.slug] : undefined;
  const buyingNote = product.slug ? productBuyingNotes[product.slug] : undefined;
  const size = getListingSize(product);
  const sizeDrawing = isDrawable(size)
    ? <ScaleDrawing size={size} shape={product.slug ? productShapes[product.slug] : undefined} ofSet={/\bset of \d/i.test(product.name)} />
    : undefined;
  const heritageRelated = (heritage?.related ?? []).filter(slug => slug !== product.slug).flatMap(slug => {
    const piece = products.find(item => item.slug === slug && item.published !== false);
    return piece ? [{ name: piece.name.trim(), href: getProductPath(piece) }] : [];
  });
  return <div className={`${forest.surface} ${forest.productSurface}`}>
    <div className="heritage-shell"><Breadcrumbs items={[{ label: "Home", href: "/" }, { label: product.category, href: `/${getCategoryPath(product.category)}` }, { label: product.name.trim(), href: getProductPath(product) }]} /></div>
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "Product", "@id": `${url}#product`,
      name: product.name.trim(), description: product.description, url,
      ...(product.id ? { productID: product.id, sku: product.id } : {}),
      category: product.category,
      ...(images.length ? { image: images } : {}),
      brand: { "@type": "Brand", name: "KumaonRang" },
      offers: { "@type": "Offer", url, priceCurrency: "INR", price: shownPrice(product),
        ...(product.usualPrice ? { priceValidUntil: shopOffer.endsAt } : {}),
        itemCondition: "https://schema.org/NewCondition",
        // Delivery for one of this piece, by the shop's rule (shopDelivery). A keychain's price already
        // includes its delivery, so nothing is added. No transit time is promised.
        ...(product.price > 0 ? { shippingDetails: { "@type": "OfferShippingDetails",
          shippingRate: { "@type": "MonetaryAmount", value: includedDelivery(product) ? 0 : deliveryFor(product.price, parcelTotal([product])), currency: "INR" },
          shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" } } } : {}),
        hasMerchantReturnPolicy: returnPolicySchema(),
        ...(typeof product.inStock === "boolean" ? { availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } : {}),
        seller: { "@type": "Organization", "@id": `${getSiteUrl()}#business`, name: "KumaonRang" } },
    }} />
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "WebPage", "@id": `${url}#webpage`,
      url, name: product.name.trim(), mainEntity: { "@id": `${url}#product` },
      ...(images.length ? { primaryImageOfPage: images[0] } : {}),
    }} />
    <ProductDetailView key={product.id} product={product} sizeDrawing={sizeDrawing}>
      {buyingNote && <ProductBuyingNotes note={buyingNote} />}
      {heritage && <ProductHeritage guide={heritage} related={heritageRelated} />}
      {related.length > 0 && <section className={forest.related} aria-labelledby="related-products-title">
        <header>
          <div><h2 id="related-products-title">More pieces like this</h2></div>
          <Link prefetch={false} href={`/${getCategoryPath(product.category)}`}>See all {product.category.toLowerCase()}</Link>
        </header>
        <div className="store-product-grid">{related.map(item => <ProductCard key={item.id} product={item} />)}</div>
      </section>}
      {isRegional && <nav className={guideStyles.productGuides} aria-label="Product buying guides">
        <p>More about these keepsakes</p>
        {isGolu && <Link prefetch={false} href="/golu-devta">Golu Devta: Kumaon’s god of justice</Link>}
        {isAipan && <Link prefetch={false} href="/aipan-art">Learn about Aipan art</Link>}
        <Link prefetch={false} href="/uttarakhand-gifts">Uttarakhand gift ideas</Link>
      </nav>}
      {giftContext && <nav className={guideStyles.productGuides} aria-label={giftContext.title}>
        <p>{giftContext.title}</p>
        <Link prefetch={false} href={`/uttarakhand-gifts#${giftContext.id}`}>Read the gift guide</Link>
        {giftContext.products.map(piece => <Link key={getProductPath(piece)} prefetch={false} href={getProductPath(piece)}>{piece.name.trim()}</Link>)}
      </nav>}
    </ProductDetailView>
  </div>;
}
