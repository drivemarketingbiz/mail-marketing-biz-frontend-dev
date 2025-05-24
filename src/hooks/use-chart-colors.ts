import { useMemo, useState, useEffect } from "react";

export function useChartColors() {
   // Force re-computation when theme changes
   const [themeVersion, setThemeVersion] = useState(0);

   // Listen for theme changes by observing CSS custom property changes
   useEffect(() => {
      if (typeof window === "undefined") return;

      const observer = new MutationObserver((mutations) => {
         mutations.forEach((mutation) => {
            if (mutation.type === "attributes" && mutation.attributeName === "style") {
               setThemeVersion(prev => prev + 1);
            }
         });
      });

      // Observe changes to the document head (where theme styles are injected)
      observer.observe(document.head, {
         childList: true,
         subtree: true,
         attributes: true,
         attributeFilter: ["style"]
      });

      // Also observe the root element for style changes
      observer.observe(document.documentElement, {
         attributes: true,
         attributeFilter: ["style"]
      });

      return () => observer.disconnect();
   }, []);

   return useMemo(() => {
      // Function to get CSS custom property value
      const getCSSVar = (variableName: string): string => {
         if (typeof window === "undefined") {
            // Return fallback colors for SSR
            return getSSRFallbackColor(variableName);
         }

         const root = document.documentElement;
         const value = getComputedStyle(root).getPropertyValue(variableName).trim();

         // If the value is in HSL format, convert it to a usable color
         if (value) {
            // HSL values in CSS custom properties are stored without the hsl() wrapper
            return `hsl(${value})`;
         }

         // Return fallback if not found
         return getSSRFallbackColor(variableName);
      };

      // Fallback colors for SSR or when CSS vars are not available
      const getSSRFallbackColor = (variableName: string): string => {
         const fallbacks: Record<string, string> = {
            "--primary": "hsl(210 100% 56%)",
            "--secondary": "hsl(210 70% 95%)",
            "--accent": "hsl(210 60% 90%)",
            "--muted": "hsl(210 20% 92%)",
            "--destructive": "hsl(0 100% 50%)",
            "--chart-1": "hsl(210 100% 56%)",
            "--chart-2": "hsl(142 76% 36%)",
            "--chart-3": "hsl(25 95% 53%)",
            "--chart-4": "hsl(271 91% 65%)",
            "--chart-5": "hsl(348 83% 47%)",
         };
         return fallbacks[variableName] || "hsl(210 100% 56%)";
      };

      // Generate chart colors based on theme
      const primary = getCSSVar("--primary");
      const secondary = getCSSVar("--secondary");
      const accent = getCSSVar("--accent");
      const muted = getCSSVar("--muted");
      const destructive = getCSSVar("--destructive");

      // Create variations of the primary color for multi-series charts
      const createColorVariations = (baseColor: string) => {
         // Try different HSL regex patterns to handle various formats
         const hslPatterns = [
            /hsl\((\d+)\s+(\d+)%\s+(\d+)%\)/,  // hsl(210 100% 56%)
            /hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/, // hsl(210, 100%, 56%)
            /(\d+)\s+(\d+)%\s+(\d+)%/,          // 210 100% 56%
         ];

         let hslMatch = null;
         for (const pattern of hslPatterns) {
            hslMatch = baseColor.match(pattern);
            if (hslMatch) break;
         }

         if (!hslMatch) {
            // If we can't parse it, return the base color and some fallback variations
            return [
               baseColor,
               primary,
               accent,
               secondary,
               destructive,
            ];
         }

         const [, h, s, l] = hslMatch.map(Number);

         return [
            baseColor, // Original
            `hsl(${h} ${Math.max(s - 20, 20)}% ${Math.min(l + 15, 85)}%)`, // Lighter
            `hsl(${h} ${Math.min(s + 10, 100)}% ${Math.max(l - 15, 15)}%)`, // Darker
            `hsl(${(h + 30) % 360} ${s}% ${l}%)`, // Hue shifted
            `hsl(${(h + 60) % 360} ${Math.max(s - 10, 30)}% ${l}%)`, // Another hue
         ];
      };

      const primaryVariations = createColorVariations(primary);

      return {
         // Single colors
         primary,
         secondary,
         accent,
         muted,
         destructive,

         // Chart color arrays for multi-series charts
         chartColors: primaryVariations,

         // Specific color combinations for different chart types
         pieChartColors: [
            primary,
            primaryVariations[1], // Lighter variant
            primaryVariations[2], // Darker variant
            accent,
            secondary,
         ],

         lineChartColors: {
            primary: primary,
            secondary: primaryVariations[1],
            success: `hsl(142 76% 36%)`, // Green
            warning: `hsl(45 93% 47%)`, // Yellow
            danger: destructive,
         },

         areaChartColors: {
            primary: primary,
            secondary: primaryVariations[1],
            tertiary: accent,
         },

         // Gradient stops for area charts
         gradients: {
            primary: {
               start: primary,
               end: primary.replace(/hsl\(([^)]+)\)/, (_, hsl) => `hsl(${hsl})`).replace(/(\d+)%\)$/, "0%)"),
            },
            secondary: {
               start: primaryVariations[1],
               end: primaryVariations[1].replace(/(\d+)%\)$/, "0%)"),
            },
         },
      };
   }, [themeVersion]); // Depend on themeVersion to trigger re-computation
}

export function useChartColorPalette(count: number) {
   const { chartColors } = useChartColors();

   return useMemo(() => {
      if (count <= chartColors.length) {
         return chartColors.slice(0, count);
      }

      // If we need more colors than available, repeat the pattern
      const colors = [];
      for (let i = 0; i < count; i++) {
         colors.push(chartColors[i % chartColors.length]);
      }
      return colors;
   }, [chartColors, count]);
} 