const colors = {
  dark: {
    text: "#E6EDF3",
    tint: "#58A6FF",
    background: "#0D1117",
    foreground: "#E6EDF3",
    card: "#161B22",
    cardForeground: "#E6EDF3",
    primary: "#58A6FF",
    primaryForeground: "#0D1117",
    secondary: "#1C2128",
    secondaryForeground: "#8B949E",
    muted: "#1C2128",
    mutedForeground: "#8B949E",
    accent: "#58A6FF",
    accentForeground: "#0D1117",
    destructive: "#F85149",
    destructiveForeground: "#FFFFFF",
    warning: "#F0A84A",
    warningForeground: "#0D1117",
    success: "#3FB950",
    successForeground: "#0D1117",
    border: "#30363D",
    input: "#21262D",
    electricBlue: "#58A6FF",
    alertRed: "#F85149",
    alertYellow: "#F0A84A",
    alertGreen: "#3FB950",
    glassBackground: "rgba(22, 27, 34, 0.7)",
    glassBorder: "rgba(88, 166, 255, 0.2)",
    shadow: "rgba(0,0,0,0.5)",
  },

  light: {
    // ── HMI Professional Light Palette ──────────────────────────────
    text: "#2D3748",                // Dark Charcoal — primary text
    tint: "#4F46E5",                // Electric Indigo — nominal active state
    background: "#FFFFFF",          // Pure white canvas
    foreground: "#2D3748",          // Dark Charcoal
    card: "#FFFFFF",                // White cards
    cardForeground: "#2D3748",
    primary: "#4F46E5",             // Electric Indigo
    primaryForeground: "#FFFFFF",
    secondary: "#F1F5F9",
    secondaryForeground: "#2D3748",
    muted: "#F1F5F9",
    mutedForeground: "#94A3B8",     // Neutral Gray — secondary/other-vehicle data
    accent: "#4F46E5",
    accentForeground: "#FFFFFF",
    // ── Safety Spectrum ─────────────────────────────────────────────
    destructive: "#DC2626",         // Crimson Red   — HIGH risk / collision
    destructiveForeground: "#FFFFFF",
    warning: "#F59E0B",             // Amber Orange  — speed >80 km/h or dist <50 m
    warningForeground: "#FFFFFF",
    success: "#10B981",             // Emerald Green — LOW risk / nominal safe
    successForeground: "#FFFFFF",
    // ── Structure ───────────────────────────────────────────────────
    border: "#E0E6ED",              // Soft Slate — card borders & dividers
    input: "#F1F5F9",
    electricBlue: "#4F46E5",        // Alias → Electric Indigo (nominal)
    alertRed: "#DC2626",            // Crimson Red
    alertYellow: "#F59E0B",         // Amber Orange
    alertGreen: "#10B981",          // Emerald Green
    glassBackground: "rgba(255,255,255,0.92)",
    glassBorder: "rgba(79,70,229,0.2)",
    shadow: "rgba(30,42,58,0.07)",
  },

  radius: 12,
};

export default colors;
