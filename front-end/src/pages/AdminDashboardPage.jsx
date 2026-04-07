import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import {
  createProduct,
  listAdminProducts,
  updateProduct,
  updateProductStatus,
} from "../lib/api";
import {
  AVAILABILITY_LABELS,
  CATEGORY_LABELS,
  CONDITION_LABELS,
  SIZE_OPTIONS,
  formatCurrency,
} from "../lib/catalog";


const emptyForm = {
  name: "",
  category: "vestidos",
  price: "",
  description: "",
  size: "Unico",
  condition: "seminovo",
  availability: "disponivel",
  featured: false,
  image: null,
};


export default function AdminDashboardPage({ token }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProducts = async () => {
    setLoading(true);

    try {
      const payload = await listAdminProducts(token, { include_archived: true });
      setProducts(payload.items);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [token]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...form,
        featured: String(form.featured),
      };

      if (editingId) {
        await updateProduct(token, editingId, payload);
        toast.success("Peça atualizada.");
      } else {
        await createProduct(token, payload);
        toast.success("Peça publicada no catálogo.");
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadProducts();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      description: product.description,
      size: product.size,
      condition: product.condition,
      availability: product.availability,
      featured: product.featured,
      image: null,
    });
  };

  const toggleArchive = async (product) => {
    try {
      await updateProductStatus(token, product.id, {
        archived: !product.archived,
      });
      await loadProducts();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="admin-shell">
      <div>
        <span className="section-kicker">Área administrativa</span>
        <h1>Painel simples para publicar rápido e manter a vitrine viva.</h1>
      </div>

      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="field">
            <span>Nome da peça</span>
            <input
              aria-label="Nome da peça"
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              required
              value={form.name}
            />
          </label>

          <label className="field">
            <span>Categoria do produto</span>
            <select
              aria-label="Categoria do produto"
              onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
              value={form.category}
            >
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Preço</span>
            <input
              aria-label="Preço"
              min="0"
              onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
              required
              step="0.01"
              type="number"
              value={form.price}
            />
          </label>

          <label className="field">
            <span>Tamanho</span>
            <select
              aria-label="Tamanho"
              onChange={(event) => setForm((current) => ({ ...current, size: event.target.value }))}
              value={form.size}
            >
              {SIZE_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Estado da peça</span>
            <select
              aria-label="Estado da peça"
              onChange={(event) => setForm((current) => ({ ...current, condition: event.target.value }))}
              value={form.condition}
            >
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
              onChange={(event) => setForm((current) => ({ ...current, availability: event.target.value }))}
              value={form.availability}
            >
              {Object.entries(AVAILABILITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="field" style={{ gridColumn: "1 / -1" }}>
            <span>Descrição</span>
            <textarea
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              value={form.description}
            />
          </label>

          <label className="field">
            <span>Foto principal</span>
            <input
              accept="image/*"
              onChange={(event) =>
                setForm((current) => ({ ...current, image: event.target.files?.[0] ?? null }))
              }
              type="file"
            />
          </label>

          <label className="field">
            <span>Destaque na home</span>
            <select
              onChange={(event) => setForm((current) => ({ ...current, featured: event.target.value === "true" }))}
              value={String(form.featured)}
            >
              <option value="false">Não</option>
              <option value="true">Sim</option>
            </select>
          </label>
        </div>

        <div className="cta-row">
          <button className="primary-button" disabled={saving} type="submit">
            {saving ? "Salvando..." : editingId ? "Atualizar peça" : "Publicar peça"}
          </button>
          {editingId ? (
            <button
              className="secondary-button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
              type="button"
            >
              Cancelar edição
            </button>
          ) : null}
        </div>
      </form>

      <div>
        <div className="section-heading">
          <div>
            <span className="section-kicker">Acervo publicado</span>
            <h2 className="section-title">Peças já cadastradas</h2>
          </div>
        </div>

        {loading ? <div className="empty-state">Carregando peças do painel...</div> : null}
        {!loading && !products.length ? (
          <div className="empty-state">Nenhuma peça cadastrada ainda.</div>
        ) : null}
        <div className="admin-products">
          {products.map((product) => (
            <article className="admin-product-card" key={product.id}>
              <div className="admin-product-card__row">
                <div>
                  <strong>{product.name}</strong>
                  <p>
                    {formatCurrency(product.price)} • {product.category} • {product.size}
                  </p>
                </div>
                <span className={`availability-pill availability-pill--${product.availability}`}>
                  {product.archived ? "Arquivado" : AVAILABILITY_LABELS[product.availability]}
                </span>
              </div>

              <p>{product.description || "Sem descrição cadastrada."}</p>

              <div className="admin-product-card__actions">
                <button className="secondary-button" onClick={() => startEditing(product)} type="button">
                  Editar
                </button>
                <button className="ghost-button" onClick={() => toggleArchive(product)} type="button">
                  {product.archived ? "Reativar" : "Arquivar"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
