export const BASES = [
  { id: 'oat', name: 'Warm Oat', colors: ['#f6f1ea', '#fffdf9', '#3e3028'] },
  { id: 'espresso', name: 'Soft Espresso', colors: ['#f3ebe2', '#fefbf7', '#3a2920'] },
  { id: 'matcha', name: 'Misty Matcha', colors: ['#eff4ec', '#fbfef9', '#303a2d'] },
];
export const ACCENTS = [
  { id: 'classic', name: 'Classic', colors: ['#7a543e', '#668750'] },
  { id: 'honey', name: 'Honey', colors: ['#d89f36', '#fdf1cf'] },
  { id: 'terracotta', name: 'Terracotta', colors: ['#c47457', '#f8e4dc'] },
  { id: 'strawberry-matcha', name: 'Strawberry-Matcha', colors: ['#dd7f97', '#668952'] },
  { id: 'lavender-oat', name: 'Lavender-Oat', colors: ['#8c79b5', '#e8dfd3'] },
];
export const validTheme = (t) => t && BASES.some((b) => b.id === t.base) && ACCENTS.some((a) => a.id === t.accent);
