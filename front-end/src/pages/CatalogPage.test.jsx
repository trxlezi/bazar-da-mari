import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const listProducts = vi.fn();

vi.mock("../lib/api", () => ({
  API_BASE_URL: "http://localhost:5000",
  listProducts: (...args) => listProducts(...args),
}));

import CatalogPage from "./CatalogPage";

describe("CatalogPage", () => {
  beforeEach(() => {
    listProducts.mockReset();
  });

  it("loads products and refetches when filters change", async () => {
    listProducts.mockImplementation(async (filters) => {
      if (filters.category === "blusas") {
        return { items: [], total: 0 };
      }

      return {
        items: [
          {
            id: 1,
            name: "Vestido Floral",
            price: 79.9,
            category: "vestidos",
            size: "M",
            condition: "seminovo",
            availability: "disponivel",
            image_primary: "/static/uploads/vestido.jpg",
            whatsapp_url: "https://wa.me/5511999999999",
          },
        ],
        total: 1,
      };
    });

    render(
      <MemoryRouter>
        <CatalogPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Vestido Floral")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Categoria"), {
      target: { value: "blusas" },
    });

    await waitFor(() => {
      expect(listProducts).toHaveBeenLastCalledWith(
        expect.objectContaining({ category: "blusas" }),
      );
    });
  });
});
