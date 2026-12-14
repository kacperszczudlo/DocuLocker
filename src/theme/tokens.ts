import { TextStyle, ViewStyle } from "react-native";

/**
 * DocuLocker Design System Tokens
 * Conforming to Google Material Design 3, Apple HIG 2025, and W3C WCAG 2.2 AA.
 * Based on 8pt Spatial Grid Architecture.
 */

export const colors = {
  // Tła i powierzchnie (Ciemny, elegancki granat ze wzoru marki)
  background: "#0B111E", // Brand Dark Navy
  surface: "#152033", // Główna powierzchnia kart
  surfaceElevated: "#1E2D47", // Karty uniesione i modale
  surfaceSubtle: "#0F1827", // Pola wejściowe i tła list

  // Krawędzie i podziały
  border: "#24344D",
  borderLight: "#334866",
  borderFocused: "#2DD4BF", // Teal focus ring
  borderSubtle: "#1C293D",

  // Typografia i kontrasty (WCAG 2.2 AAA/AA)
  textPrimary: "#FFFFFF", // Czysta biel jak w logotypie "Docu"
  textSecondary: "#94A3B8", // Czytelny szary dla metadanych (kontrast > 5.5:1)
  textMuted: "#64748B", // Dla drugorzędnych etykiet i ikon nieaktywnych
  textBrand: "#2DD4BF", // Akcent tekstowy dla słowa "Locker"
  textInverse: "#0B111E",

  // Akcenty i akcje (Główny brandowy Teal)
  primary: "#14B8A6", // Teal 500
  primaryLight: "#2DD4BF", // Teal 400
  primaryDark: "#0F766E", // Teal 700
  primarySubtle: "rgba(20, 184, 166, 0.15)",

  // Kolory brandowe wektorowe (zgodne z oficjalnym wzorem ikony DocuLocker)
  brandNavy: "#0B111E",
  brandTeal: "#14B8A6",
  brandTealLight: "#2DD4BF",
  brandCyan: "#06B6D4",
  brandMint: "#10B981",
  brandMintLight: "#4ADE80",
  brandElectricBlue: "#14B8A6", // zachowane dla kompatybilności wstecznej

  // Statusy i semantyka
  success: "#10B981", // Emerald/Mint 500 (Aktywna ochrona)
  successSubtle: "rgba(16, 185, 129, 0.15)",
  warning: "#F59E0B", // Amber 500 (Wygasająca wkrótce)
  warningSubtle: "rgba(245, 158, 11, 0.15)",
  danger: "#EF4444", // Red 500 (Błąd / termin minął)
  dangerSubtle: "rgba(239, 68, 68, 0.15)",
  claimed: "#06B6D4", // Cyan 500 (W trakcie reklamacji)
  claimedSubtle: "rgba(6, 182, 212, 0.15)",
  expired: "#64748B", // Szary (Wygasła)
  expiredSubtle: "rgba(100, 116, 139, 0.15)",
} as const;

export const spacing = {
  xs: 4, // 0.5x
  sm: 8, // 1x (Podstawa siatki 8pt)
  md: 16, // 2x
  lg: 24, // 3x
  xl: 32, // 4x
  xxl: 48, // 6x
} as const;

export const radii = {
  xs: 4,
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 9999,
} as const;

/**
 * Standardowa skala ikon wedlug Google M3 i Apple HIG:
 * 16 (inline), 20 (kompaktowe), 24 (standard UI), 32 (akcenty kart), 48 (hero/puste stany)
 */
export const iconSizes = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 48,
} as const;

export const typography: Record<string, TextStyle> = {
  titleLarge: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.textPrimary,
  },
  titleMedium: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  titleSmall: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  bodyLarge: {
    fontSize: 16,
    fontWeight: "400",
    color: colors.textPrimary,
  },
  bodyMedium: {
    fontSize: 14,
    fontWeight: "400",
    color: colors.textSecondary,
  },
  bodySmall: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  numericBold: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primaryLight,
  },
};

export const touchTargets = {
  minHeight: 48, // 48dp wg Google Material Design 3 i Apple HIG
  minHitSlop: {
    top: 12,
    bottom: 12,
    left: 12,
    right: 12,
  },
  activeOpacity: 0.7,
} as const;

export const shadows = {
  subtle: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  } as ViewStyle,
  medium: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  } as ViewStyle,
  floating: {
    shadowColor: "#007BFF",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 10,
  } as ViewStyle,
};

/**
 * Konfiguracja ikon i kolorów akcentu dla kategorii dokumentów
 */
export const CATEGORY_ICON_MAP: Record<
  string,
  { icon: string; color: string; bg: string }
> = {
  Elektronika: {
    icon: "laptop-outline",
    color: "#38BDF8",
    bg: "rgba(56, 189, 248, 0.15)",
  },
  AGD: {
    icon: "home-outline",
    color: "#00B4D8",
    bg: "rgba(0, 180, 216, 0.15)",
  },
  "Odzież i Obuwie": {
    icon: "shirt-outline",
    color: "#F472B6",
    bg: "rgba(244, 114, 182, 0.15)",
  },
  "Dom i Ogród": {
    icon: "leaf-outline",
    color: "#34D399",
    bg: "rgba(52, 211, 153, 0.15)",
  },
  Motoryzacja: {
    icon: "car-sport-outline",
    color: "#FB923C",
    bg: "rgba(251, 146, 60, 0.15)",
  },
  "Zdrowie i Uroda": {
    icon: "medkit-outline",
    color: "#A78BFA",
    bg: "rgba(167, 139, 250, 0.15)",
  },
  Inne: {
    icon: "receipt-outline",
    color: "#94A3B8",
    bg: "rgba(148, 163, 184, 0.15)",
  },
};
