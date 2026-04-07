import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import { listProducts } from "../lib/api";


export default function HomePage() {
  const [featuredItems, setFeaturedItems] = useState([]);

  useEffect(() => {
    let active = true;

    listProducts({ featured: true, availability: "disponivel" })
      .then((payload) => {
        if (active) {
          setFeaturedItems(payload.items.slice(0, 3));
        }
      })
      .catch(() => {
        if (active) {
          setFeaturedItems([]);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-panel">
          <span className="section-kicker">Catálogo contemporâneo para o bazar</span>
          <h1>Uma vitrine acolhedora para vender bem antes do primeiro “oi”.</h1>
          <p className="hero-lead">
            O catálogo valoriza as fotos, organiza as peças únicas e deixa o caminho natural:
            escolher, entender o estado da peça e reservar pelo WhatsApp com confiança.
          </p>
          <div className="cta-row">
            <Link className="primary-button" to="/catalogo">
              Explorar catálogo
            </Link>
            <Link className="secondary-button" to="/admin/login">
              Entrar no painel
            </Link>
          </div>
          <div className="stat-grid">
            <div className="stat-card">
              <strong>Peças únicas</strong>
              <span>Cada cadastro já nasce pronto para atendimento individual.</span>
            </div>
            <div className="stat-card">
              <strong>Reserva fácil</strong>
              <span>O CTA principal conduz direto para a conversa no WhatsApp.</span>
            </div>
            <div className="stat-card">
              <strong>Admin leve</strong>
              <span>Publicação rápida para manter o catálogo sempre atualizado.</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <article className="feature-card feature-card--image">
            <div>
              <span className="section-kicker" style={{ color: "#ffe3cd" }}>
                Curadoria com presença
              </span>
              <h2 style={{ marginBottom: 10 }}>
                Fotos, estado e contexto em uma vitrine que parece boutique.
              </h2>
            </div>
          </article>
          <article className="feature-card feature-card--soft">
            <span className="section-kicker">Base pronta para crescer</span>
            <p>
              Hoje o contato fecha no WhatsApp. Amanhã, a mesma base suporta automações,
              métricas e novas integrações sem remontar tudo.
            </p>
          </article>
        </div>
      </section>

      <section className="page-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Peças em destaque</span>
            <h2 className="section-title">Coleção pronta para chamar atenção no primeiro scroll.</h2>
          </div>
          <p>
            Destaques ajudam a Mari a empurrar as melhores peças sem perder a sensação de acervo
            curado e vivo.
          </p>
        </div>

        {featuredItems.length ? (
          <div className="product-grid">
            {featuredItems.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            Os destaques aparecem aqui assim que o painel administrativo começar a publicar peças.
          </div>
        )}
      </section>
    </>
  );
}
