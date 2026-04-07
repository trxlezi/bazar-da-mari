import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const listAdminProducts = vi.fn();
const createProduct = vi.fn();
const updateProductStatus = vi.fn();

vi.mock("../lib/api", () => ({
  listAdminProducts: (...args) => listAdminProducts(...args),
  createProduct: (...args) => createProduct(...args),
  updateProductStatus: (...args) => updateProductStatus(...args),
}));

import AdminDashboardPage from "./AdminDashboardPage";

describe("AdminDashboardPage", () => {
  beforeEach(() => {
    listAdminProducts.mockReset();
    createProduct.mockReset();
    updateProductStatus.mockReset();
  });

  it("creates a product and archives an existing one", async () => {
    listAdminProducts
      .mockResolvedValueOnce({
        items: [
          {
            id: 10,
            name: "Blusa Linho",
            category: "blusas",
            price: 59.9,
            size: "P",
            condition: "bom_estado",
            availability: "disponivel",
            featured: false,
            archived: false,
            image_primary: "/static/uploads/blusa.jpg",
          },
        ],
        total: 1,
      })
      .mockResolvedValueOnce({
        items: [
          {
            id: 10,
            name: "Blusa Linho",
            category: "blusas",
            price: 59.9,
            size: "P",
            condition: "bom_estado",
            availability: "disponivel",
            featured: false,
            archived: false,
            image_primary: "/static/uploads/blusa.jpg",
          },
        ],
        total: 1,
      })
      .mockResolvedValueOnce({
        items: [
          {
            id: 10,
            name: "Blusa Linho",
            category: "blusas",
            price: 59.9,
            size: "P",
            condition: "bom_estado",
            availability: "disponivel",
            featured: false,
            archived: true,
            image_primary: "/static/uploads/blusa.jpg",
          },
        ],
        total: 1,
      });

    createProduct.mockResolvedValue({ product: { id: 11 } });
    updateProductStatus.mockResolvedValue({ product: { id: 10, archived: true } });

    render(<AdminDashboardPage token="token-teste" />);

    expect(await screen.findByText("Blusa Linho")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Nome da peça"), {
      target: { value: "Vestido Festa" },
    });
    fireEvent.change(screen.getByLabelText("Categoria do produto"), {
      target: { value: "vestidos" },
    });
    fireEvent.change(screen.getByLabelText("Preço"), {
      target: { value: "129.90" },
    });
    fireEvent.change(screen.getByLabelText("Tamanho"), {
      target: { value: "M" },
    });
    fireEvent.change(screen.getByLabelText("Estado da peça"), {
      target: { value: "seminovo" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Publicar peça" }));

    await waitFor(() => {
      expect(createProduct).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole("button", { name: "Arquivar" }));

    await waitFor(() => {
      expect(updateProductStatus).toHaveBeenCalledWith("token-teste", 10, {
        archived: true,
      });
    });
  });
});
