import { getProducts } from "@/lib/products";
import { cartProduct, type CartProduct } from "@/lib/cart-quote";
import { CartPage } from "@/components/cart/cart-page";
import { pageMetadata } from "@/lib/seo";
import { getUpiQrSvg } from "@/lib/payment-qr";
import { getGiftGuideIdeas } from "@/lib/gift-guide";
import { PieceGrid, toPiece, type Piece } from "@/components/layout/pieces";
export const dynamic = "force-dynamic";
export const metadata = {...pageMetadata({title:"Your cart",path:"/cart",description:"Review your KumaonRang products, quantities and requests, then share one order enquiry with Sneha on WhatsApp."}),robots:{index:false,follow:true}};
export default async function CartRoute() {
  let catalog: CartProduct[] = [];
  let suggestions: Piece[] = [];
  let catalogFailed = false;
  try {
    const products = await getProducts();
    catalog = products.map(cartProduct);
    // One keychain, frame, magnet and nameplate, for a cart with nothing in it yet.
    suggestions = getGiftGuideIdeas(products).flatMap(idea => toPiece(idea.product)).slice(0, 4);
  }
  catch { catalogFailed = true; }
  // Rendered here so the photo manifest stays out of the cart's JavaScript.
  return <CartPage catalog={catalog} catalogFailed={catalogFailed} upiQr={await getUpiQrSvg()} suggestions={suggestions.length > 0 && <PieceGrid pieces={suggestions} />} />;
}
