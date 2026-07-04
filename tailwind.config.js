/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Exact tokens from the Claude Design source
        ink: '#050604',        // outermost background
        screen: '#0a0b08',     // app screen background
        lime: '#c9f23a',       // primary accent
        cardio: '#ff9150',     // orange (Ausdauer)
        mobility: '#7ab4ff',   // blue (Mobility)
        fg: '#f3f5ee',         // primary text
      },
      fontFamily: {
        serif: ["'Instrument Serif'", 'serif'],
        sans: ["'Space Grotesk'", 'system-ui', 'sans-serif'],
      },
      borderRadius: { xl2: '22px', xl3: '26px' },
    },
  },
  plugins: [],
}
