import { COLOR_PRESETS, type Branding } from "./defaults";
function rgb(hex: string) {
  return [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
}
export function luminance(hex: string) {
  return rgb(hex)
    .map((value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    })
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
}
export function contrast(a: string, b: string) {
  const values = [luminance(a), luminance(b)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
function mix(a: string, b: string, amount: number) {
  const first = rgb(a),
    second = rgb(b);
  return (
    "#" +
    first
      .map((value, index) =>
        Math.round(value + (second[index] - value) * amount)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
function palette(color: string, highlight?: string) {
  const tint = highlight ?? color;
  return {
    50: mix(tint, "#ffffff", 0.95),
    100: mix(tint, "#ffffff", 0.9),
    200: mix(tint, "#ffffff", 0.75),
    300: mix(tint, "#ffffff", 0.6),
    400: highlight ?? mix(color, "#ffffff", 0.45),
    500: color,
    600: color,
    700: mix(color, "#000000", 0.16),
    800: mix(color, "#000000", 0.3),
    900: mix(color, "#000000", 0.5),
    950: mix(color, "#000000", 0.7),
  };
}
export function themeVariables(value: Branding, dark = false): Record<string, string> {
  // Identify approved ramps from their persisted anchors. Custom edits stop using
  // the preset ramp; no extra database field or public settings fetch is needed.
  const preset = COLOR_PRESETS.find(
    (preset) => preset.primary === value.primary && preset.accent === value.accent,
  );
  const colors = dark ? value.dark : value.light,
    output: Record<string, string> = {
      "--store-canvas": colors.background,
      "--store-surface": colors.surface,
      "--store-ink": colors.text,
      "--store-muted": mix(colors.surface, colors.text, 0.72),
      "--store-muted-surface": mix(colors.surface, colors.text, 0.07),
      "--store-outline": mix(colors.surface, colors.text, 0.12),
      "--store-font":
        value.font === "system"
          ? "system-ui, sans-serif"
          : value.font === "serif"
            ? "Georgia, serif"
            : "var(--font-geist-sans), sans-serif",
    };
  for (const [family, color, highlight] of [
    ["brand", value.primary, preset?.brandHighlight],
    ["accent", value.accent, preset?.accentHighlight],
  ] as const)
    for (const [shade, hex] of Object.entries(palette(color, highlight)))
      output[`--store-${family}-${shade}`] = hex;
  return output;
}
/** Called only with validated hex colors and fixed keys/fonts; no arbitrary CSS input. */
export function themeStylesheet(value: Branding) {
  const rule = (dark: boolean) =>
    Object.entries(themeVariables(value, dark))
      .map(([key, color]) => `${key}:${color}`)
      .join(";");
  return `:root{${rule(false)}}.dark{${rule(true)}}`;
}
