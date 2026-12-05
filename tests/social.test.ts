import { describe, expect, test } from "vitest";
import { resolveCard } from "../src/lib/social";

const cards = { home: { title: "Home", subtitle: "Sub" } };

describe("link preview card", () => {
  test("returns the card", () => {
    expect(resolveCard(cards, "home", "A page", "/")).toEqual(cards.home);
  });

  test("a page without a description fails the build", () => {
    expect(() => resolveCard(cards, "home", "  ", "/x")).toThrow(
      "/x: the page needs a description",
    );
  });

  test("a page with an unknown card fails the build", () => {
    expect(() => resolveCard(cards, "nope", "A page", "/x")).toThrow(
      'card "nope" is not in src/og-cards.json',
    );
  });
});
