const lightColors = {
  background: "#F4EFE6",
  backgroundSecondary: "#ECE4D7",
  surface: "#FBF8F3",
  surfaceMuted: "#F2EBDD",
  surfaceElevated: "#FFFFFF",
  text: "#1B1712",
  textMuted: "#716759",
  textInverse: "#FFFDFC",
  primary: "#18392F",
  primarySoft: "#DBE7E0",
  accent: "#B97A3D",
  accentSoft: "#F5E0C8",
  border: "#E0D5C5",
  danger: "#B94837",
  success: "#2F7D57",
  overlay: "rgba(24, 57, 47, 0.08)",
  tabBar: "#FFFDFC",
  input: "#FFFCF8",
  fab: "#18392F",
} as const;

const darkColors = {
  background: "#0E1714",
  backgroundSecondary: "#14211C",
  surface: "#14211C",
  surfaceMuted: "#1A2A24",
  surfaceElevated: "#1C2D26",
  text: "#F5EFE4",
  textMuted: "#AB9F91",
  textInverse: "#0E1714",
  primary: "#B7D5C8",
  primarySoft: "#28463C",
  accent: "#D9A167",
  accentSoft: "#473520",
  border: "#294239",
  danger: "#D76A59",
  success: "#72C495",
  overlay: "rgba(183, 213, 200, 0.1)",
  tabBar: "#16251F",
  input: "#1A2A24",
  fab: "#B7D5C8",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

export const typography = {
  display: 36,
  heading: 26,
  title: 18,
  body: 16,
  caption: 13,
  micro: 11,
} as const;

export const shadows = {
  card: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 22,
    elevation: 6,
  },
  floating: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 10,
  },
} as const;

export const baseTheme = {
  spacing,
  radius,
  typography,
  shadows,
} as const;

export function createTheme(mode: "light" | "dark") {
  return {
    ...baseTheme,
    colors: mode === "dark" ? darkColors : lightColors,
    mode,
  } as const;
}

export type AppTheme = ReturnType<typeof createTheme>;
