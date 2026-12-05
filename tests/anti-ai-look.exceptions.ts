// Site-owned exceptions to the anti AI look rules. Each entry needs a reason
// next to it. Keep this list short: an exception is a design decision, not
// a way to silence the test.

// Selectors allowed to use a border-radius other than the radius tokens,
// 0 or 50%. For example a card that imitates a physical object.
export const radiusSelectors: string[] = [];
