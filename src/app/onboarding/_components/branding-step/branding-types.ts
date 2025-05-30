export interface LogoInfo {
   logoFile: File | null;
   logoUrl: string;
   hasLogo: boolean;
}

export interface BrandColors {
   primaryColor: string;
   secondaryColor: string;
   accentColor: string;
   selectedColorPalette: string;
}

export interface BrandFonts {
   headingFont: string;
   bodyFont: string;
   selectedFontPair: string;
}

export interface BrandingFormData {
   logo: LogoInfo;
   colors: BrandColors;
   fonts: BrandFonts;
}

export interface Question {
   id: string;
   question: string;
   subtitle?: string;
   type: "logo" | "colors" | "fonts";
}

// Predefined color palettes
export const colorPalettes = [
   {
      name: "Professional Blue",
      primary: "#2563eb",
      secondary: "#64748b",
      accent: "#f59e0b",
      id: "professional-blue"
   },
   {
      name: "Modern Purple",
      primary: "#7c3aed",
      secondary: "#6b7280",
      accent: "#10b981",
      id: "modern-purple"
   },
   {
      name: "Classic Navy",
      primary: "#1e40af",
      secondary: "#475569",
      accent: "#ef4444",
      id: "classic-navy"
   },
   {
      name: "Fresh Green",
      primary: "#059669",
      secondary: "#6b7280",
      accent: "#f59e0b",
      id: "fresh-green"
   },
   {
      name: "Warm Orange",
      primary: "#ea580c",
      secondary: "#64748b",
      accent: "#8b5cf6",
      id: "warm-orange"
   },
   {
      name: "Elegant Black",
      primary: "#1f2937",
      secondary: "#6b7280",
      accent: "#3b82f6",
      id: "elegant-black"
   },
   {
      name: "Vibrant Pink",
      primary: "#ec4899",
      secondary: "#64748b",
      accent: "#06b6d4",
      id: "vibrant-pink"
   },
   {
      name: "Deep Teal",
      primary: "#0d9488",
      secondary: "#6b7280",
      accent: "#f59e0b",
      id: "deep-teal"
   }
];

export const fontPairs = [
   {
      name: "Modern Sans",
      heading: "Inter",
      body: "Inter",
      id: "modern-sans",
      preview: {
         heading: "font-sans font-bold",
         body: "font-sans"
      }
   },
   {
      name: "Classic Serif",
      heading: "Playfair Display",
      body: "Source Serif Pro",
      id: "classic-serif",
      preview: {
         heading: "font-serif font-bold",
         body: "font-serif"
      }
   },
   {
      name: "Professional Mix",
      heading: "Montserrat",
      body: "Open Sans",
      id: "professional-mix",
      preview: {
         heading: "font-sans font-bold tracking-tight",
         body: "font-sans"
      }
   },
   {
      name: "Creative Display",
      heading: "Poppins",
      body: "Nunito Sans",
      id: "creative-display",
      preview: {
         heading: "font-sans font-bold",
         body: "font-sans"
      }
   },
   {
      name: "Editorial Style",
      heading: "Merriweather",
      body: "Lato",
      id: "editorial-style",
      preview: {
         heading: "font-serif font-bold",
         body: "font-sans"
      }
   },
   {
      name: "Tech Startup",
      heading: "Space Grotesk",
      body: "DM Sans",
      id: "tech-startup",
      preview: {
         heading: "font-sans font-bold tracking-tight",
         body: "font-sans"
      }
   },
   {
      name: "Elegant Contrast",
      heading: "Cormorant Garamond",
      body: "Work Sans",
      id: "elegant-contrast",
      preview: {
         heading: "font-serif font-bold",
         body: "font-sans"
      }
   },
   {
      name: "Minimal Clean",
      heading: "Raleway",
      body: "Source Sans Pro",
      id: "minimal-clean",
      preview: {
         heading: "font-sans font-bold tracking-wide",
         body: "font-sans"
      }
   },
   {
      name: "Luxury Brand",
      heading: "Crimson Text",
      body: "Karla",
      id: "luxury-brand",
      preview: {
         heading: "font-serif font-bold",
         body: "font-sans"
      }
   },
   {
      name: "Contemporary",
      heading: "Roboto Slab",
      body: "Roboto",
      id: "contemporary",
      preview: {
         heading: "font-serif font-bold",
         body: "font-sans"
      }
   },
   {
      name: "Creative Agency",
      heading: "Oswald",
      body: "PT Sans",
      id: "creative-agency",
      preview: {
         heading: "font-sans font-bold tracking-wide uppercase",
         body: "font-sans"
      }
   },
   {
      name: "Friendly Modern",
      heading: "Quicksand",
      body: "Noto Sans",
      id: "friendly-modern",
      preview: {
         heading: "font-sans font-bold",
         body: "font-sans"
      }
   },
   {
      name: "Classic Editorial",
      heading: "Libre Baskerville",
      body: "Libre Franklin",
      id: "classic-editorial",
      preview: {
         heading: "font-serif font-bold",
         body: "font-sans"
      }
   },
   {
      name: "Bold Impact",
      heading: "Rubik",
      body: "IBM Plex Sans",
      id: "bold-impact",
      preview: {
         heading: "font-sans font-bold",
         body: "font-sans"
      }
   },
   {
      name: "Sophisticated",
      heading: "EB Garamond",
      body: "Fira Sans",
      id: "sophisticated",
      preview: {
         heading: "font-serif font-bold",
         body: "font-sans"
      }
   },
   {
      name: "Geometric Modern",
      heading: "Manrope",
      body: "Plus Jakarta Sans",
      id: "geometric-modern",
      preview: {
         heading: "font-sans font-bold",
         body: "font-sans"
      }
   },
   {
      name: "Vintage Style",
      heading: "Abril Fatface",
      body: "Droid Sans",
      id: "vintage-style",
      preview: {
         heading: "font-serif font-bold",
         body: "font-sans"
      }
   },
   {
      name: "Clean Corporate",
      heading: "Lexend",
      body: "Public Sans",
      id: "clean-corporate",
      preview: {
         heading: "font-sans font-bold",
         body: "font-sans"
      }
   }
];

export const questions: Question[] = [
   {
      id: "logo",
      question: "Upload your logo",
      subtitle: "Share your logo so we can incorporate it into your brand identity",
      type: "logo"
   },
   {
      id: "colors",
      question: "Choose your brand colors",
      subtitle: "Select a color palette that represents your brand personality",
      type: "colors"
   },
   {
      id: "fonts",
      question: "Select your fonts",
      subtitle: "Pick typography that matches your brand's voice and style",
      type: "fonts"
   }
]; 