/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Brand Primary Palette (Patch Bro Amber/Gold)
        brand: {
          50: "#fffbeb",
          100: "#fef3c7",
          200: "#fde68a",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#f59e0b",
          600: "#d97706",
          700: "#b45309",
          800: "#92400e",
          900: "#78350f",
          950: "#451a03",
          DEFAULT: "#f59e0b",
        },

        // Curated Neutral / Slate Grayscale for Dark Ops Console
        gray: {
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#cbd5e1",
          400: "#94a3b8",
          500: "#64748b",
          600: "#475569",
          700: "#334155",
          800: "#1e293b",
          850: "#172033",
          900: "#0f172a",
          950: "#020617",
        },

        // Semantic Status Colors for Each of the 13 Job Lifecycle States
        job: {
          draft: {
            bg: "#1e293b",
            text: "#94a3b8",
            border: "#334155",
            DEFAULT: "#64748b",
          },
          published: {
            bg: "#172554",
            text: "#93c5fd",
            border: "#1e40af",
            DEFAULT: "#3b82f6",
          },
          inviting: {
            bg: "#451a03",
            text: "#fcd34d",
            border: "#92400e",
            DEFAULT: "#f59e0b",
          },
          assigned: {
            bg: "#1e1b4b",
            text: "#a5b4fc",
            border: "#3730a3",
            DEFAULT: "#6366f1",
          },
          on_the_way: {
            bg: "#3b0764",
            text: "#d8b4fe",
            border: "#6b21a8",
            DEFAULT: "#a855f7",
          },
          arrived: {
            bg: "#083344",
            text: "#67e8f9",
            border: "#155e75",
            DEFAULT: "#06b6d4",
          },
          job_sheet_pending: {
            bg: "#422006",
            text: "#fde047",
            border: "#854d0e",
            DEFAULT: "#eab308",
          },
          job_sheet_confirmed: {
            bg: "#042f2e",
            text: "#5eead4",
            border: "#115e59",
            DEFAULT: "#14b8a6",
          },
          in_progress: {
            bg: "#0c4a6e",
            text: "#7dd3fc",
            border: "#075985",
            DEFAULT: "#0284c7",
          },
          additional_work: {
            bg: "#431407",
            text: "#fdba74",
            border: "#9a3412",
            DEFAULT: "#ea580c",
          },
          completed: {
            bg: "#052e16",
            text: "#86efac",
            border: "#166534",
            DEFAULT: "#22c55e",
          },
          cancelled: {
            bg: "#4c0519",
            text: "#fda4af",
            border: "#9f1239",
            DEFAULT: "#f43f5e",
          },
          expired: {
            bg: "#18181b",
            text: "#a1a1aa",
            border: "#27272a",
            DEFAULT: "#71717a",
          },
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["JetBrains Mono", "Menlo", "Monaco", "Courier New", "monospace"],
      },
      borderRadius: {
        xs: "0.125rem",   // 2px
        sm: "0.25rem",    // 4px
        DEFAULT: "0.375rem", // 6px
        md: "0.5rem",     // 8px
        lg: "0.75rem",    // 12px
        xl: "1rem",       // 16px
        "2xl": "1.25rem", // 20px
        "3xl": "1.5rem",  // 24px
        full: "9999px",
      },
    },
  },
  plugins: [],
};
