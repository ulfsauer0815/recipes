import { describe, expect, it } from "vitest";
import { servingIngredients } from "../ingredients";
import type { Ingredient } from "../types";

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

  it("shows two thirds", () => {
    expect(amount(2, 3, 1)).toBe("⅔");
    expect(amount(5, 3, 1)).toBe("1⅔");
  });

  it("shows fractions for values close to a fraction", () => {
    expect(amount(0.33, 1, 1)).toBe("⅓");
    expect(amount(0.67, 1, 1)).toBe("⅔");
  });
});

function serve(ingredient: Ingredient, baseServings = 1, servings = 1) {
  return servingIngredients([ingredient], baseServings, servings)[0];
}

describe("servingIngredients amount calculation", () => {
  it("scales the quantity to the number of servings", () => {
    expect(serve({ name: "Mehl", quantity: 200, unit: "g" }, 4, 6).amount).toBe(
      "300",
    );
  });

  it("treats missing or zero base servings as one serving", () => {
    expect(serve({ name: "Test", quantity: 2 }, undefined, 3).amount).toBe("6");
    expect(serve({ name: "Test", quantity: 2 }, 0, 3).amount).toBe("6");
  });
});

describe("servingIngredients singular forms", () => {
  it("uses the singular name for amounts up to one", () => {
    expect(serve({ name: "Eier", quantity: 1 }).name).toBe("Ei");
    expect(serve({ name: "Eier", quantity: 1 }, 2, 1).name).toBe("Ei");
    expect(serve({ name: "Lorbeerblätter", quantity: 1 }).name).toBe(
      "Lorbeerblatt",
    );
    expect(serve({ name: "Zwiebeln (rot)", quantity: 1 }).name).toBe(
      "Zwiebel (rot)",
    );
  });

  it("keeps the plural name for amounts above one", () => {
    expect(serve({ name: "Eier", quantity: 2 }).name).toBe("Eier");
    expect(serve({ name: "Eier", quantity: 3 }, 2, 1).name).toBe("Eier");
  });

  it("keeps names without a singular mapping", () => {
    expect(serve({ name: "Mehl", quantity: 1, unit: "g" }).name).toBe("Mehl");
  });

  it("keeps the name without quantity", () => {
    expect(serve({ name: "Eier" }).name).toBe("Eier");
  });

  it("uses the singular unit for amounts up to one", () => {
    expect(serve({ name: "Knoblauch", quantity: 1, unit: "Zehen" }).unit).toBe(
      "Zehe",
    );
    expect(serve({ name: "Knoblauch", quantity: 2, unit: "Zehen" }).unit).toBe(
      "Zehen",
    );
  });

  it("keeps Bund for any amount", () => {
    expect(serve({ name: "Petersilie", quantity: 1, unit: "Bund" }).unit).toBe(
      "Bund",
    );
    expect(serve({ name: "Petersilie", quantity: 2, unit: "Bund" }).unit).toBe(
      "Bund",
    );
  });
});

describe("servingIngredients replacement", () => {
  it("passes the replacement through", () => {
    expect(
      serve({ name: "Butter", quantity: 1, replacement: "Margarine" })
        .replacement,
    ).toBe("Margarine");
    expect(serve({ name: "Butter", quantity: 1 }).replacement).toBeUndefined();
  });
});
