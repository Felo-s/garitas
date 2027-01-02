// Design tokens for Garitas (US-12): colors, type scale, spacing and radius.
// Every screen and component reads from here; no literal colors elsewhere.
// Color carries status only, and every status also has text (US-12).

import { useColorScheme } from "react-native";

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24 } as const;
export const radius = { md: 12, lg: 16 } as const;

// Type scale: few sizes, and components use these instead of fixed pixels
// for text that must follow the system text size (US-06).
export const typeScale = {
  title: 22,
  portName: 20,
  minutes: 24,
  body: 16,
  caption: 14,
} as const;

export interface Palette {
  background: string;
  surface: string;
  border: string;
  text: string;
  textSecondary: string;
  alert: string;
  accent: string;
}

// Contrast against the background is at least 4.5:1 in both schemes (US-06).
export const palettes: { light: Palette; dark: Palette } = {
  light: {
    background: "#FFFFFF",
    surface: "#F4F6F8",
    border: "#D0D5DB",
    text: "#1A1A1A",
    textSecondary: "#4A4F55",
    alert: "#B00020",
    accent: "#1F5FAD",
  },
  dark: {
    background: "#121212",
    surface: "#1E2126",
    border: "#3A3F46",
    text: "#F2F2F2",
    textSecondary: "#B8BEC6",
    alert: "#FF8A80",
    accent: "#8AB4F8",
  },
};

export function usePalette(): Palette {
  return useColorScheme() === "dark" ? palettes.dark : palettes.light;
}
