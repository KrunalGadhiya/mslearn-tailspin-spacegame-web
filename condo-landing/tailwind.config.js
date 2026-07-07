module.exports = {
  content: ['./index.html'],
  theme: {
    extend: {
      colors: {
        ink:  { DEFAULT: '#0b0f14', soft: '#11161d', card: '#161d26' },
        gold: { DEFAULT: '#c9a35c', light: '#e6c98a', dark: '#a07f3d' },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
};
