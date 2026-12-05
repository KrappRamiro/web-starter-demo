export type Card = { title: string; subtitle: string };

/**
 * Checks what a page passes to its link preview and returns the card. A page
 * without a description or a card fails the build, so no link is ever shared
 * with a bare preview.
 */
export function resolveCard(
  cards: Record<string, Card>,
  card: string,
  description: string,
  path: string,
): Card {
  if (!description.trim()) {
    throw new Error(`${path}: the page needs a description`);
  }
  const entry = cards[card];
  if (!entry) {
    throw new Error(
      `${path}: link preview card "${card}" is not in src/og-cards.json`,
    );
  }
  return entry;
}
