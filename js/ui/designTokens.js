/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Reusable JavaScript Design Tokens (mirrors CSS :root tokens for Canvas)
   ========================================================================== */

window.SKYBOUND_TOKENS = Object.freeze({
  palette: {
    // Sky Blue
    skyZenith: "#4c8ee6",
    skyMid: "#7ec8f8",
    skyHorizon: "#cceeff",
    skyDeepNight: "#1b2b52",

    // Mint Green
    mintLight: "#a7f3d0",
    mintBright: "#5eead4",
    mintMeadow: "#34d399",
    mintDeep: "#0f766e",

    // Golden Sunlight
    sunCream: "#fff7d6",
    sunGold: "#ffd166",
    sunAmber: "#f59e0b",
    sunWarmth: "rgba(255, 223, 128, 0.35)",

    // Lavender Accents
    lavenderMist: "#ede9fe",
    lavenderSoft: "#c4b5fd",
    lavenderBloom: "#a78bfa",
    lavenderDeep: "#5b4b8a",

    // Neutrals & Depth
    cloudWhite: "#ffffff",
    cloudSoft: "rgba(255, 255, 255, 0.86)",
    inkTwilight: "#1e294b",
    inkMuted: "#51628a"
  },

  typography: {
    displayFont: "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif",
    bodyFont: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    sizes: {
      hero: 56,
      h1: 36,
      h2: 24,
      body: 16,
      small: 13
    }
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48
  },

  radii: {
    sm: 10,
    md: 18,
    lg: 28,
    pill: 999
  },

  shadows: {
    soft: "rgba(27, 43, 82, 0.18)",
    deep: "rgba(27, 43, 82, 0.32)",
    sunGlow: "rgba(255, 209, 102, 0.48)",
    mintGlow: "rgba(94, 234, 212, 0.45)"
  }
});
