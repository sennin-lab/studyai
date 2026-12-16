/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // slate-900 = #0F172A, slate-800 = #1E293B, slate-50 = #F8FAFC, blue-600 = #2563EB
      boxShadow: {
        // Material 3 風のエレベーション（影は控えめに）
        elev1: '0 1px 2px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04)',
        elev2: '0 4px 12px rgba(15,23,42,0.08), 0 2px 4px rgba(15,23,42,0.05)',
        elev3: '0 12px 32px rgba(15,23,42,0.12), 0 4px 8px rgba(15,23,42,0.06)',
      },
    },
  },
  plugins: [],
};
