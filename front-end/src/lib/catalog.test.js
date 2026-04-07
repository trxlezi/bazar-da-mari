import { describe, expect, it } from "vitest";

import { buildCatalogQuery, formatCurrency } from "./catalog";

describe("catalog helpers", () => {
  it("builds a query string with only filled filters", () => {
    expect(
      buildCatalogQuery({
        category: "vestidos",
        size: "M",
        condition: "",
        availability: "disponivel",
        search: "floral",
      }),
    ).toBe("?category=vestidos&size=M&availability=disponivel&search=floral");
  });

  it("formats currency in BRL", () => {
    expect(formatCurrency(79.9)).toBe("R$ 79,90");
  });
});
