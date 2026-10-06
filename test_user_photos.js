const MLEngine = require('./ml_engine.js');

// Test 1: Fresh chicken photo with plastic wrap glare (white reflection lum > 240, pink meat r=220,g=160,b=170)
function makeRawChickenWithPlasticGlare() {
  const w = 480, h = 360;
  const pixels = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const isPlasticGlare = (x > 200 && x < 240 && y > 140 && y < 190);
      const isShadow = (y > 310 || x < 40);
      if (isPlasticGlare) {
        pixels[idx] = 252; pixels[idx+1] = 252; pixels[idx+2] = 250;
      } else if (isShadow) {
        pixels[idx] = 20; pixels[idx+1] = 18; pixels[idx+2] = 22;
      } else {
        // Raw fresh chicken breast
        const noise = (Math.sin(x*0.05) + Math.cos(y*0.05)) * 8;
        pixels[idx] = Math.min(255, 225 + noise);
        pixels[idx+1] = Math.min(255, 168 + noise*0.7);
        pixels[idx+2] = Math.min(255, 178 + noise*0.6);
      }
      pixels[idx+3] = 255;
    }
  }
  return { pixels, w, h };
}

// Test 2: Cooked breakfast food (egg white, golden toast)
function makeCookedBreakfast() {
  const w = 480, h = 360;
  const pixels = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (x > 220) {
        // Golden brown toast
        pixels[idx] = 210; pixels[idx+1] = 150; pixels[idx+2] = 70;
      } else {
        // Egg white / rice
        pixels[idx] = 235; pixels[idx+1] = 230; pixels[idx+2] = 215;
      }
      pixels[idx+3] = 255;
    }
  }
  return { pixels, w, h };
}

const c1 = makeRawChickenWithPlasticGlare();
const r1 = MLEngine.predict(c1.pixels, c1.w, c1.h, { tempC: 3.5, humidity: 62 }, 'chicken');
console.log('--- TEST 1: Raw Chicken with Plastic Glare ---');
console.log('Verdict:', r1.verdict);
console.log('Probs:', r1.probabilities);
console.log('Shelf Life:', r1.shelfLife.rulFormatted);
console.log('Visual Freshness:', r1.visualFeatures.freshnessScore);
console.log('Mold Index:', r1.visualFeatures.moldIndex);

const c2 = makeCookedBreakfast();
const r2 = MLEngine.predict(c2.pixels, c2.w, c2.h, { tempC: 3.5, humidity: 62 }, 'chicken');
console.log('\n--- TEST 2: Cooked Breakfast Toast/Egg ---');
console.log('Verdict:', r2.verdict);
console.log('Probs:', r2.probabilities);
console.log('Shelf Life:', r2.shelfLife.rulFormatted);
console.log('Visual Freshness:', r2.visualFeatures.freshnessScore);
console.log('Mold Index:', r2.visualFeatures.moldIndex);
