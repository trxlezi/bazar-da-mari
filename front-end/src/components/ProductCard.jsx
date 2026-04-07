import { Link } from "react-router-dom";

import { API_BASE_URL } from "../lib/api";
import {
  AVAILABILITY_LABELS,
  CATEGORY_LABELS,
  CONDITION_LABELS,
  formatCurrency,
} from "../lib/catalog";


function resolveImage(imagePath) {
  return imagePath
    ? `${API_BASE_URL}${imagePath}`
    : "https://placehold.co/640x760/f3e7db/6c5547?text=Bazar+da+Mari";
}


export default function ProductCard({ product }) {
  return (
    <article className="product-card">
      <Link to={`/produto/${product.id}`}>
        <img
          alt={product.name}
          className="product-card__image"
          src={resolveImage(product.image_primary)}
        />
        <div className="product-card__content">
          <span className={`availability-pill availability-pill--${product.availability}`}>
            {AVAILABILITY_LABELS[product.availability] ?? product.availability}
          </span>
          <div>
            <h3>{product.name}</h3>
            <p>{formatCurrency(product.price)}</p>
          </div>
          <div className="product-card__meta">
            <span className="pill">{CATEGORY_LABELS[product.category] ?? product.category}</span>
            <span className="pill">{product.size}</span>
            <span className="pill">{CONDITION_LABELS[product.condition] ?? product.condition}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
