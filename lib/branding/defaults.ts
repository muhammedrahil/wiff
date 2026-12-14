export interface Branding {
  name: string;
  tagline: string;
  logoUrl: string;
  showNameWithLogo: boolean;
  iconUrl: string;
  primary: string;
  accent: string;
  light: { background: string; surface: string; text: string };
  dark: { background: string; surface: string; text: string };
  font: "geist" | "system" | "serif";
}
export interface ColorPreset {
  name: string;
  primary: string;
  accent: string;
  brandHighlight?: string;
  accentHighlight?: string;
}

export const COLOR_PRESETS: readonly ColorPreset[] = [
  { name: "Emerald", primary: "#047857", accent: "#0f766e" },
  { name: "Ocean", primary: "#1d4ed8", accent: "#0e7490" },
  { name: "Violet", primary: "#6d28d9", accent: "#7e22ce" },
  { name: "Rose", primary: "#be123c", accent: "#a21caf" },
  { name: "Clay", primary: "#c2410c", accent: "#a16207" },
  {
    name: "Sports Gold",
    // sports_quota's admin mark uses #f0a800 and its hero uses amber highlights.
    // Keep darker action/link anchors so existing white labels remain readable.
    primary: "#b45309",
    accent: "#a16207",
    brandHighlight: "#f0a800",
    accentHighlight: "#ffb900",
  },
];
export const DEFAULT_BRANDING: Branding = {
  name: "BootVault",
  tagline: "Discover products for your everyday.",
  logoUrl: "",
  showNameWithLogo: false,
  iconUrl: "",
  primary: COLOR_PRESETS[0].primary,
  accent: COLOR_PRESETS[0].accent,
  light: { background: "#f8fafc", surface: "#ffffff", text: "#0f172a" },
  dark: { background: "#020617", surface: "#0f172a", text: "#f1f5f9" },
  font: "geist",
};
export function storeInitials(name: string) {
  const words = name
    .trim()
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/\s+/)
    .filter(Boolean);
  return (
    words.length > 1
      ? words
          .slice(0, 2)
          .map((word) => Array.from(word)[0])
          .join("")
      : Array.from(words[0] ?? "Store")
          .slice(0, 2)
          .join("")
  ).toUpperCase();
}

export function storeDisplayName(brand: Pick<Branding, "name">) {
  return brand.name.trim() || "Store";
}
