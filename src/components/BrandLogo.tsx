import React from "react";
import { View, ViewStyle, Text, StyleSheet } from "react-native";
import Svg, {
  Path,
  Rect,
  G,
  Polygon,
  Defs,
  LinearGradient,
  Stop,
} from "react-native-svg";
import { colors } from "@/theme/tokens";

export interface BrandLogoProps {
  size?: number;
  variant?: "mark" | "lock" | "shield" | "horizontal" | "stacked";
  showBackground?: boolean;
  style?: ViewStyle;
}

/**
 * BrandLogo - Oficjalny wektorowy logotyp i sygnet DocuLocker.
 *
 * Zgodny z nowa tozsamoscia wizualna:
 * - Centralny bialy dokument z zagietym prawym gornym rogiem (#FFFFFF).
 * - Dwa dynamiczne, oplywowe luki ochronne obejmujace dokument:
 *   - Gorny-lewy luk: Gradient turkusu/cyjanu (#06B6D4 -> #0D9488).
 *   - Dolny-prawy luk: Gradient swiezej miety/szmaragdu (#10B981 -> #4ADE80).
 * - Opcjonalne ciemnogranatowe tlo (#0B111E) w standardzie Adaptive Icon.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 48,
  variant = "mark",
  showBackground = false,
  style,
}) => {
  // Dla wariantow tekstowych (horizontal / stacked) renderujemy sygnet wraz z logotypem
  if (variant === "horizontal") {
    return (
      <View style={[styles.horizontalContainer, style]}>
        <BrandLogo size={size} variant="mark" showBackground={showBackground} />
        <View style={styles.horizontalTextWrapper}>
          <Text style={[styles.brandTextDocu, { fontSize: size * 0.42 }]}>
            Docu
          </Text>
          <Text style={[styles.brandTextLocker, { fontSize: size * 0.42 }]}>
            Locker
          </Text>
        </View>
      </View>
    );
  }

  if (variant === "stacked") {
    return (
      <View style={[styles.stackedContainer, style]}>
        <BrandLogo size={size} variant="mark" showBackground={showBackground} />
        <View style={styles.stackedTextWrapper}>
          <Text style={[styles.brandTextDocu, { fontSize: size * 0.28 }]}>
            Docu
          </Text>
          <Text
            style={[
              styles.brandTextLocker,
              { fontSize: size * 0.28, marginLeft: 4 },
            ]}
          >
            Locker
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <Defs>
          {/* Gradient dla lewego/gornego luku (Turkus / Cyjan) */}
          <LinearGradient id="tealGrad" x1="0.1" y1="0.1" x2="0.8" y2="0.8">
            <Stop offset="0%" stopColor="#2DD4BF" />
            <Stop offset="50%" stopColor="#06B6D4" />
            <Stop offset="100%" stopColor="#0F766E" />
          </LinearGradient>

          {/* Gradient dla prawego/dolnego luku (Swieza zielen / Mieta) */}
          <LinearGradient id="mintGrad" x1="0.2" y1="0.2" x2="0.9" y2="0.9">
            <Stop offset="0%" stopColor="#4ADE80" />
            <Stop offset="50%" stopColor="#22C55E" />
            <Stop offset="100%" stopColor="#0D9488" />
          </LinearGradient>
        </Defs>

        {showBackground && (
          // Squircle tlo w kolorze Dark Navy (#0B111E)
          <Rect
            x="2"
            y="2"
            width="96"
            height="96"
            rx="24"
            fill="#0B111E"
            stroke="#1E2D47"
            strokeWidth="1.5"
          />
        )}

        <G id="doculocker-official-symbol">
          {/* LEWE / GORNE SKRZYDLO (TEAL/CYAN) */}
          <Path
            d="M 52 16 C 30 16 14 32 14 54 C 14 62 17 69 22 75 C 24 72 26 67 27 61 C 24 45 35 28 50 25 C 57 23 64 24 70 27 C 65 20 59 16 52 16 Z"
            fill="url(#tealGrad)"
          />

          {/* PRAWE / DOLNE SKRZYDLO (MINT/EMERALD) */}
          <Path
            d="M 48 84 C 70 84 86 68 86 46 C 86 38 83 31 78 25 C 76 28 74 33 73 39 C 76 55 65 72 50 75 C 43 77 36 76 30 73 C 35 80 41 84 48 84 Z"
            fill="url(#mintGrad)"
          />

          {/* CENTRALNY BIALY DOKUMENT */}
          <G id="document-sheet">
            {/* Cien pod dokumentem */}
            <Path
              d="M 33 26 H 55 L 67 38 V 74 H 33 Z"
              fill="rgba(0, 0, 0, 0.25)"
              transform="translate(1.5, 2)"
            />

            {/* Cialo dokumentu (czysta biel) */}
            <Path d="M 33 26 H 55 L 67 38 V 74 H 33 Z" fill="#FFFFFF" />

            {/* Zagiecie rogu dokumentu */}
            <Polygon points="55,26 67,38 55,38" fill="#CBD5E1" />
            <Path
              d="M 55 26 V 38 H 67"
              stroke="#94A3B8"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />

            {/* Subtelne wektorowe linie tekstu paragonu */}
            <Rect x="38" y="44" width="16" height="3" rx="1.5" fill="#E2E8F0" />
            <Rect x="38" y="51" width="23" height="3" rx="1.5" fill="#E2E8F0" />
            <Rect x="38" y="58" width="19" height="3" rx="1.5" fill="#E2E8F0" />
          </G>
        </G>
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  horizontalContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  horizontalTextWrapper: {
    marginLeft: 10,
    justifyContent: "center",
  },
  stackedContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  stackedTextWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  brandTextDocu: {
    color: "#FFFFFF",
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  brandTextLocker: {
    color: "#2DD4BF",
    fontWeight: "700",
    letterSpacing: -0.5,
  },
});
