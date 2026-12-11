// Tailwind v3.4.16 config used to build assets/css/tailwind.min.css.
// Rebuild with the standalone CLI (no node_modules needed):
//   ./tailwindcss -c tailwind.config.js -o assets/css/tailwind.min.css --minify
// main.js adds a few classes at runtime, so it is part of `content`.
module.exports = {
  content: ['./index.html', './thank-you.html', './assets/js/main.js'],
  theme: {
    extend: {
      colors: { brand: '#005FDD', accent: '#EF7B21', navy: '#0F172A', muted: '#64748B', pale: '#F5F9FF', ink: '#0A0F1A', footer: '#003B7D', bento: '#F1F3F6' },
      fontFamily: { sans: ['Sora', 'system-ui', 'sans-serif'] },
    },
  },
};
