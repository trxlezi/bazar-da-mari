export const CATEGORY_LABELS = {
  vestidos: "Vestidos",
  blusas: "Blusas",
  calcas: "Calças",
  saias: "Saias",
  shorts: "Shorts",
  acessorios: "Acessórios",
  superiores: "Superiores",
  inferiores: "Inferiores",
  ongs: "ONGs",
};

export const SIZE_OPTIONS = ["PP", "P", "M", "G", "GG", "Unico"];
export const CONDITION_LABELS = {
  novo_com_etiqueta: "Novo com etiqueta",
  seminovo: "Seminovo",
  bom_estado: "Bom estado",
};
export const AVAILABILITY_LABELS = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
};

export function buildCatalogQuery(filters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  });

  const query = params.toString();
  return query ? `?${query}` : "";
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
    .format(Number(value ?? 0))
    .replace(/\u00a0/g, " ");
}
