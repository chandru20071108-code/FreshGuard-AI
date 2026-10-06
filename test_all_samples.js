const MLEngine = require('./ml_engine.js');

const makeFoodData = (type) => {
  const w = 240, h = 180;
  const pixels = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const noise = (Math.sin(x * 0.1) + Math.cos(y * 0.1)) * 10;
      if (type === 'chicken_fresh') {
        pixels[idx] = Math.min(255, 230 + noise);
        pixels[idx+1] = Math.min(255, 170 + noise*0.8);
        pixels[idx+2] = Math.min(255, 185 + noise*0.6);
      } else if (type === 'chicken_spoil') {
        pixels[idx] = Math.min(255, 110 + noise);
        pixels[idx+1] = Math.min(255, 125 + noise);
        pixels[idx+2] = Math.min(255, 105 + noise);
      } else if (type === 'fish_fresh') {
        pixels[idx] = Math.min(255, 245 + noise);
        pixels[idx+1] = Math.min(255, 110 + noise*0.5);
        pixels[idx+2] = Math.min(255, 100 + noise*0.5);
      } else if (type === 'keyboard_nonfood') {
        const isBorder = (x % 20 === 0) || (y % 16 === 0);
        const val = isBorder ? 210 : 25;
        pixels[idx] = val;
        pixels[idx+1] = val;
        pixels[idx+2] = val;
      } else if (type === 'phone_nonfood') {
        const isCenter = x > 40 && x < 200 && y > 30 && y < 150;
        pixels[idx] = isCenter ? 15 : 200;
        pixels[idx+1] = isCenter ? 20 : 205;
        pixels[idx+2] = isCenter ? 30 : 210;
      } else if (type === 'hand_nonfood') {
        const isHand = x > 50 && x < 190 && y > 30 && y < 160;
        if (isHand) {
          pixels[idx] = 210;   // R
          pixels[idx+1] = 150; // G
          pixels[idx+2] = 120; // B
        } else {
          pixels[idx] = 230;
          pixels[idx+1] = 235;
          pixels[idx+2] = 240;
        }
      } else if (type === 'bread_fresh') {
        const isBread = x > 40 && x < 200 && y > 35 && y < 145;
        if (isBread) {
          pixels[idx] = Math.min(255, 205 + noise);   // R golden tan
          pixels[idx+1] = Math.min(255, 145 + noise); // G
          pixels[idx+2] = Math.min(255, 65 + noise*0.5); // B low blue
        } else {
          pixels[idx] = 245; pixels[idx+1] = 245; pixels[idx+2] = 245;
        }
      } else if (type === 'bread_moldy') {
        const isBread = x > 40 && x < 200 && y > 35 && y < 145;
        const isMoldSpot = (Math.pow(x - 100, 2) + Math.pow(y - 80, 2) < 900) || (Math.pow(x - 150, 2) + Math.pow(y - 100, 2) < 1200);
        if (isMoldSpot) {
          pixels[idx] = 30 + noise*0.5;   // R dark
          pixels[idx+1] = 85 + noise*0.8; // G green mold
          pixels[idx+2] = 60 + noise*0.5; // B blue-green
        } else if (isBread) {
          pixels[idx] = 160 + noise;
          pixels[idx+1] = 120 + noise;
          pixels[idx+2] = 70 + noise;
        } else {
          pixels[idx] = 245; pixels[idx+1] = 245; pixels[idx+2] = 245;
        }
      }
      pixels[idx+3] = 255;
    }
  }
  return { pixels, w, h };
};

const tests = [
  { name: 'Fresh Chicken', type: 'chicken_fresh', foodKey: 'chicken', expFood: true, expVerdict: 'FRESH' },
  { name: 'Spoiled Chicken', type: 'chicken_spoil', foodKey: 'chicken', expFood: true, expVerdict: 'SPOILED' },
  { name: 'Fresh Salmon', type: 'fish_fresh', foodKey: 'fish', expFood: true, expVerdict: 'FRESH' },
  { name: 'Fresh Bread', type: 'bread_fresh', foodKey: 'bread', expFood: true, expVerdict: 'FRESH' },
  { name: 'Moldy Bread', type: 'bread_moldy', foodKey: 'bread', expFood: true, expVerdict: 'SPOILED' },
  { name: 'Laptop Keyboard', type: 'keyboard_nonfood', foodKey: 'chicken', expFood: false, expVerdict: 'NOT_FOOD' },
  { name: 'Smartphone Device', type: 'phone_nonfood', foodKey: 'chicken', expFood: false, expVerdict: 'NOT_FOOD' },
  { name: 'Human Hand/Skin', type: 'hand_nonfood', foodKey: 'chicken', expFood: false, expVerdict: 'NOT_FOOD' }
];

console.log('--- RUNNING DUAL-STAGE VISION AI BENCHMARK ---');
let allPass = true;

for (const t of tests) {
  const d = makeFoodData(t.type);
  const res = MLEngine.predict(d.pixels, d.w, d.h, { tempC: 3.5, humidity: 62 }, t.foodKey);
  const pass = (res.isFood === t.expFood) && (res.verdict === t.expVerdict);
  if (!pass) allPass = false;
  console.log(`[${pass ? 'PASS' : 'FAIL'}] ${t.name}: isFood=${res.isFood} (exp: ${t.expFood}), verdict=${res.verdict} (exp: ${t.expVerdict}), latency=${res.latencyMs}ms`);
}

console.log('ALL TESTS PASSED:', allPass);
