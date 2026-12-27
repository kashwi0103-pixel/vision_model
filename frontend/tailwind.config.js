/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#FF5C00',
          hover: '#E65100',
          light: '#FFF2EA',
          soft: '#FFE4D3',
          muted: '#FFD1B5',
        },
        canvas: '#F7F8FA',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#171717',
          secondary: '#707070',
          muted: '#9CA3AF',
        },
        line: {
          DEFAULT: '#E8E8E8',
          subtle: '#F1F2F4',
        },
        status: {
          success: '#16A34A',
          successBg: '#ECFDF3',
          warning: '#F59E0B',
          warningBg: '#FFFBEB',
          error: '#DC2626',
          errorBg: '#FEF2F2',
          info: '#2563EB',
          infoBg: '#EFF6FF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        control: '12px',
        pill: '9999px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 24, 40, 0.04), 0 4px 16px rgba(16, 24, 40, 0.03)',
        elevated: '0 8px 24px rgba(16, 24, 40, 0.08)',
        brand: '0 6px 18px rgba(255, 92, 0, 0.24)',
        'brand-sm': '0 2px 10px rgba(255, 92, 0, 0.20)',
      },
    },
  },
  plugins: [],
};
