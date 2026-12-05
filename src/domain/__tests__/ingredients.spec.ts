import { describe, expect, it } from "vitest";
import { servingIngredients } from "../ingredients";

function amount(quantity: number, baseServings: number, servings: number) {
  return servingIngredients(
    [{ name: "Test", quantity }],
    baseServings,
    servings,
  )[0].amount;
}

describe("servingIngredients amount formatting", () => {
  it("shows whole numbers unchanged", () => {
    expect(amount(4, 8, 4)).toBe("2");
  });

  it("shows simple fractions", () => {
    expect(amount(1, 8, 4)).toBe("½");
    expect(amount(1, 8, 2)).toBe("¼");
    expect(amount(1, 3, 1)).toBe("⅓");
  });

  it("does not show eighths", () => {
    expect(amount(1, 8, 1)).toBe(
      (0.125).toLocaleString(undefined, { maximumFractionDigits: 2 }),
    );
  });

  it("shows mixed numbers", () => {
    expect(amount(4, 8, 3)).toBe("1½");
    expect(amount(1, 8, 6)).toBe("¾");
    expect(amount(2, 3, 5)).toBe("3⅓");
  });

  it("falls back to decimals when no fraction fits", () => {
    expect(amount(1, 10, 3)).toBe((0.3).toLocaleString());
  });

  it("returns empty string without quantity", () => {
    expect(servingIngredients([{ name: "Salz" }], 8, 4)[0].amount).toBe("");
  });

  it("shows decimals for g and ml", () => {
    for (const unit of ["mg", "g", "kg", "ml", "cl", "dl", "l"]) {
      expect(
        servingIngredients([{ name: "Test", quantity: 3, unit }], 2, 1)[0]
          .amount,
      ).toBe((1.5).toLocaleString());
    }
  });

  it("shows fractions for other units", () => {
    expect(
      servingIngredients([{ name: "Test", quantity: 3, unit: "EL" }], 2, 1)[0]
        .amount,
    ).toBe("1½");
  });
});
