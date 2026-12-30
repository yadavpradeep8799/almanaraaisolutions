/* Colour themes. Choose one in config.js: theme: 'emerald', 'maroon' or 'orange'.
   The page (CSS variables) and every 3D model read their colours from here. */
window.THEMES = {
  emerald: { name: 'Emerald and gold', main: '#0a6b4f', deep: '#07523c', glow: '#0f7d5d', d2: '#0a3d2f', dark: '#06241c', soft: '#f7f2e6', pale: '#e3efe5', pale2: '#bfdccb', line: '#ddd5c2', ondark: '#d3e8dc', rule: '#2f5f4e', accent: '#f0b23a', ink: '#0d1a15', ink2: '#33423b', grey: '#55625b' },
  maroon: { name: 'Maroon and peach', main: '#8f1d3f', deep: '#6f1430', glow: '#a92a50', d2: '#4a0f24', dark: '#290814', soft: '#fbf2ec', pale: '#f6e1dd', pale2: '#ecc4bf', line: '#e6d3cb', ondark: '#f3d7d8', rule: '#713347', accent: '#f4ab6a', ink: '#1d0d12', ink2: '#4a343a', grey: '#6a565a' },
  orange: { name: 'Charcoal and orange', main: '#c2410c', deep: '#9a3208', glow: '#c94a12', d2: '#3a2a22', dark: '#1a1715', soft: '#f5f3ef', pale: '#f9e4d8', pale2: '#f2c9b0', line: '#dedad2', ondark: '#eadfd7', rule: '#55483f', accent: '#ffb35c', ink: '#161412', ink2: '#403b36', grey: '#5f5a54' }
};
window.setTheme = n => { const t = THEMES[n] || THEMES.maroon, s = document.documentElement.style; for (const k in t) if (k !== 'name') s.setProperty('--' + k, t[k]); window.THEME = t; document.querySelector('meta[name=theme-color]')?.setAttribute('content', t.dark); };
{ let n = window.SITE?.theme; if (window.SITE?.preview) { try { n = localStorage.getItem('am-theme') || n; } catch (e) {} } setTheme(n); }
