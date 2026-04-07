import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import { listProducts } from "../lib/api";
import {
  CATEGORY_LABELS,
  CONDITION_LABELS,
  SIZE_OPTIONS,
} from "../lib/catalog";


const initialFilters = {
  category: "",
  size: "",
  condition: "",
  availability: "disponivel",
  search: "",
};


export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    ...initialFilters,
    category: searchParams.get("category") ?? "",
    size: searchParams.get("size") ?? "",
    condition: searchParams.get("condition") ?? "",
    availability: searchParams.get("availability") ?? "disponivel",
    search: searchParams.get("search") ?? "",
  }));
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const nextParams = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        nextParams[key] = value;
      }
    });
    setSearchParams(nextParams, { replace: true });

    let active = true;
    setLoading(true);
    setError("");

    listProducts(filters)
      .then((payload) => {
        if (active) {
          setProducts(payload.items);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
          setProducts([]);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [filters, setSearchParams]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  return (
    <section className="catalog-shell">
      <div className="catalog-panel">
        <span className="section-kicker">Catálogo</span>
        <h1 className="section-title">Peças únicas, organizadas para descoberta rápida.</h1>
        <p className="hero-lead">
          Filtre por categoria, tamanho, estado e disponibilidade para reduzir a conversa repetitiva
          e deixar o WhatsApp focado em fechar a reserva.
        </p>

        <div className="filter-grid">
          <label className="field">
            <span>Buscar peça</span>
            <input
              onChange={(event) => updateFilter("search", event.target.value)}
              placeholder="Ex.: vestido floral"
              value={filters.search}
            />
          </label>

          <label className="field">
            <span>Categoria</span>
            <select
              aria-label="Categoria"
              onChange={(event) => updateFilter("category", event.target.value)}
              value={filters.category}
            >
              <option value="">Todas</option>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Tamanho</span>
            <select
              aria-label="Tamanho"
              onChange={(event) => updateFilter("size", event.target.value)}
              value={filters.size}
            >
              <option value="">Todos</option>
              {SIZE_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Estado</span>
            <select
              aria-label="Estado"
              onChange={(event) => updateFilter("condition", event.target.value)}
              value={filters.condition}
            >
              <option value="">Todos</option>
              {Object.entries(CONDITION_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Disponibilidade</span>
            <select
              aria-label="Disponibilidade"
              onChange={(event) => updateFilter("availability", event.target.value)}
              value={filters.availability}
            >
              <option value="disponivel">Disponível</option>
              <option value="reservado">Reservado</option>
              <option value="vendido">Vendido</option>
              <option value="">Todos</option>
            </select>
          </label>
        </div>

        <div className="results-bar">
          <span>{loading ? "Carregando peças..." : `${products.length} peça(s) encontradas`}</span>
          <button className="ghost-button" onClick={() => setFilters(initialFilters)} type="button">
            Limpar filtros
          </button>
        </div>

        {error ? <div className="empty-state">{error}</div> : null}
        {!error && !loading && !products.length ? (
          <div className="empty-state">
            Nenhuma peça bateu com os filtros atuais. Ajuste os filtros para explorar outras opções.
          </div>
        ) : null}
        {!error && products.length ? (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
