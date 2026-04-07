import { buildCatalogQuery } from "./catalog";


export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000";


async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error ?? "Nao foi possivel concluir a requisicao.");
  }

  return payload;
}


export function listProducts(filters = {}) {
  return request(`/produtos${buildCatalogQuery(filters)}`);
}


export function getProduct(productId) {
  return request(`/produtos/${productId}`);
}


export function loginAdmin(credentials) {
  return request("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
}


export function listAdminProducts(token, filters = { include_archived: true }) {
  return request(`/admin/produtos${buildCatalogQuery(filters)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}


function buildProductFormData(values) {
  const formData = new FormData();

  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }
    formData.append(key, value);
  });

  return formData;
}


export function createProduct(token, values) {
  return request("/admin/produtos", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: buildProductFormData(values),
  });
}


export function updateProduct(token, productId, values) {
  return request(`/admin/produtos/${productId}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: buildProductFormData(values),
  });
}


export function updateProductStatus(token, productId, values) {
  return request(`/admin/produtos/${productId}/status`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  });
}
