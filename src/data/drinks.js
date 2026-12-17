export const SIZES = ['small', 'medium', 'large'];
export const SIZE_MULT = {
  small: { caffeine: 0.75, sugar: 0.75, price: 0.8 },
  medium: { caffeine: 1, sugar: 1, price: 1 },
  large: { caffeine: 1.3, sugar: 1.35, price: 1.2 },
};
// colors: [top layer, bottom layer]; mug: has a ceramic-mug version when hot; temp: default temperature
export const PRESETS = [
  { name: 'Americano', category: 'coffee', temp: 'hot', caffeine: 95, sugar: 0, price: 110, colors: ['#5a3b28', '#7a5238'] },
  { name: 'Latte', category: 'coffee', temp: 'hot', mug: true, caffeine: 75, sugar: 9, price: 140, colors: ['#d9bfa0', '#8a5a3b'] },
  { name: 'Iced Latte', category: 'coffee', temp: 'iced', caffeine: 75, sugar: 9, price: 145, colors: ['#c9a27e', '#f2e9dc'] },
  { name: 'Cappuccino', category: 'coffee', temp: 'hot', mug: true, caffeine: 75, sugar: 6, price: 140, colors: ['#efe1cf', '#8a5a3b'] },
  { name: 'Cold Brew', category: 'coffee', temp: 'iced', caffeine: 155, sugar: 0, price: 150, colors: ['#3d2a1f', '#5a3b28'] },
  { name: 'Mocha', category: 'coffee', temp: 'hot', mug: true, caffeine: 90, sugar: 22, price: 160, colors: ['#c9a58a', '#4a2e22'] },
  { name: 'Iced Matcha Latte', category: 'matcha', temp: 'iced', caffeine: 70, sugar: 10, price: 160, colors: ['#8fb36f', '#f4efe6'] },
  { name: 'Hot Matcha Latte', category: 'matcha', temp: 'hot', mug: true, caffeine: 70, sugar: 10, price: 155, colors: ['#8fb36f', '#f4efe6'] },
  { name: 'Usucha', category: 'matcha', temp: 'hot', mug: true, caffeine: 65, sugar: 0, price: 130, colors: ['#7fa860', '#5f8a47'] },
  { name: 'Strawberry Matcha', category: 'matcha', temp: 'iced', caffeine: 70, sugar: 18, price: 180, colors: ['#8fb36f', '#f4a6b0'] },
  { name: 'Dirty Matcha', category: 'matcha', temp: 'iced', caffeine: 145, sugar: 10, price: 190, colors: ['#8fb36f', '#5a3b28'] },
  { name: 'Hojicha Latte', category: 'matcha', temp: 'hot', mug: true, caffeine: 30, sugar: 10, price: 150, colors: ['#b98a63', '#f1e6d6'] },
];
export const presetByName = (n) => PRESETS.find((p) => p.name === n);
export const estimate = (preset, size) => {
  const m = SIZE_MULT[size];
  return {
    caffeineMg: Math.round(preset.caffeine * m.caffeine),
    sugarG: Math.round(preset.sugar * m.sugar),
    price: Math.round(preset.price * m.price),
  };
};
export const uid = () => Math.random().toString(36).slice(2, 10);

export function generateSample(year = new Date().getFullYear()) {
  let s = year;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const pad = (n) => String(n).padStart(2, '0');
  const out = {};
  for (let m = 0; m < 12; m++) {
    const days = new Date(year, m + 1, 0).getDate(); // handles leap years
    for (let d = 1; d <= days; d++) {
      if (rnd() < 0.3) continue;
      const n = rnd() < 0.78 ? 1 : rnd() < 0.7 ? 2 : 3;
      const list = [];
      for (let i = 0; i < n; i++) {
        const category = rnd() < 0.42 ? 'matcha' : 'coffee';
        const pool = PRESETS.filter((p) => p.category === category);
        const p = pool[Math.floor(rnd() * pool.length)];
        const size = rnd() < 0.2 ? 'small' : rnd() < 0.75 ? 'medium' : 'large';
        const flip = p.name !== 'Usucha' && rnd() < 0.2;
        const temperature = flip ? (p.temp === 'hot' ? 'iced' : 'hot') : p.temp;
        list.push({
          id: uid(), category, drinkType: p.name, temperature, size,
          time: `${pad(7 + Math.floor(rnd() * 10))}:${pad(Math.floor(rnd() * 12) * 5)}`,
          ...estimate(p, size), notes: '',
        });
      }
      list.sort((a, b) => a.time.localeCompare(b.time));
      out[`${year}-${pad(m + 1)}-${pad(d)}`] = list;
    }
  }
  return out;
}