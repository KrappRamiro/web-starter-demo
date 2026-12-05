// The link preview card: what WhatsApp, Telegram, X and the rest show when
// someone pastes a link. One card per entry in src/og-cards.json, 1200 by
// 630, drawn with the site's own tokens and fonts from DESIGN.md.
//
// This file belongs to the site: redesign the card during the mock rounds
// (the skill asks for it), so the preview does not look like a template.
// Satori takes plain objects shaped like React elements; see
// https://github.com/vercel/satori for the CSS it supports.

/**
 * @param {{ title: string; subtitle: string; site: string;
 *   colors: Record<string, string>; font: string }} card
 */
export function cardTree({ title, subtitle, site, colors, font }) {
  const bg = colors.neutral ?? "white";
  const fg = colors.primary ?? "black";
  const accent = colors.accent ?? fg;
  return {
    type: "div",
    props: {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        // Satori sizes boxes as content-box: without this, the padding pushes
        // the last line out of the image.
        boxSizing: "border-box",
        background: bg,
        color: fg,
        fontFamily: font,
      },
      children: [
        {
          type: "div",
          props: {
            style: { width: 96, height: 12, background: accent },
          },
        },
        {
          type: "div",
          props: {
            style: { display: "flex", flexDirection: "column", gap: 24 },
            children: [
              {
                type: "div",
                props: {
                  style: { fontSize: 88, fontWeight: 700, lineHeight: 1 },
                  children: title,
                },
              },
              {
                type: "div",
                props: { style: { fontSize: 40 }, children: subtitle },
              },
            ],
          },
        },
        {
          type: "div",
          props: { style: { fontSize: 28 }, children: site },
        },
      ],
    },
  };
}
