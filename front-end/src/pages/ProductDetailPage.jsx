import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { API_BASE_URL, getProduct } from "../lib/api";
import {
  AVAILABILITY_LABELS,
  CATEGORY_LABELS,
  CONDITION_LABELS,
  formatCurrency,
} from "../lib/catalog";


function resolveImages(product) {
  const gallery = [product.image_primary, ...(product.gallery ?? [])].filter(Boolean);

  if (!gallery.length) {
    return ["https://placehold.co/960x1120/f3e7db/6c5547?text=Bazar+da+Mari"];
  }

  return gallery.map((path) =>
    path.startsWith("http") ? path : `${API_BASE_URL}${path}`,
  );
}


export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getProduct(id)
      .then((payload) => {
        if (active) {
          setProduct(payload.product);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const images = useMemo(() => (product ? resolveImages(product) : []), [product]);

  if (error) {
    return (
      <section className="product-detail">
        <div className="empty-state">{error}</div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="product-detail">
        <div className="empty-state">Carregando detalhes da peça...</div>
      </section>
    );
  }

  return (
    <section className="product-detail">
      <div className="product-gallery">
        {images.map((image) => (
          <img key={image} alt={product.name} src={image} />
        ))}
      </div>

      <article className="product-detail__panel">
        <span className={`availability-pill availability-pill--${product.availability}`}>
          {AVAILABILITY_LABELS[product.availability] ?? product.availability}
        </span>
        <h1>{product.name}</h1>
        <p className="hero-lead">{product.description}</p>
        <div className="detail-meta">
          <span className="pill">{CATEGORY_LABELS[product.category] ?? product.category}</span>
          <span className="pill">{product.size}</span>
          <span className="pill">{CONDITION_LABELS[product.condition] ?? product.condition}</span>
        </div>
        <h2>{formatCurrency(product.price)}</h2>
        <div className="cta-row">
          <a
            className="primary-button"
            href={product.whatsapp_url}
            rel="noreferrer"
            target="_blank"
          >
            Reservar pelo WhatsApp
          </a>
          <Link className="secondary-button" to="/catalogo">
            Voltar ao catálogo
          </Link>
        </div>
      </article>
    </section>
  );
}
