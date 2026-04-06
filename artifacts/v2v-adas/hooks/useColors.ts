import colors from "@/constants/colors";

/**
 * Returns the light design tokens for the V2V-ADAS dashboard.
 * The dashboard uses a professional light theme with Indigo Blue (#3F51B5)
 * primary accents and Success Green (#4CAF50) for nominal status.
 */
export function useColors() {
  return { ...colors.light, radius: colors.radius };
}
