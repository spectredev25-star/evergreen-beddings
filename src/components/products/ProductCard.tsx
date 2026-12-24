import Link from "next/link";
import type { Product } from "@/types/product";
import { ProductImage } from "@/components/products/ProductImage";
import { formatPrice } from "@/lib/site";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <Link href={`/shop/${product.id}`} className="product-image-wrap">
        <ProductImage
          src={product.image}
          alt={product.name}
          sizes="(max-width: 700px) 50vw, 30vw"
          className="product-image"
        />
        <div className="image-placeholder">
          <span>EVERGREEN</span>
          <b>{product.category.toUpperCase()}</b>
        </div>
        <span className="product-view">VIEW DETAILS ↗</span>
      </Link>
      <div className="product-card-meta">
        <div>
          <span className="product-category">{product.category}</span>
          <h3>
            <Link href={`/shop/${product.id}`}>{product.name}</Link>
          </h3>
        </div>
        <strong>{formatPrice(product.price)}</strong>
      </div>
    </article>
  );
}
