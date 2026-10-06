// Check with real dataset generator
const MLEngine = require('./ml_engine.js');

// Create a synthetic food image with natural gradient and fibers (like dataset_samples.js)
const width = 200, height = 150;
const foodPixels = new Uint8ClampedArray(width * height * 4);

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const idx = (y * width + x) * 4;
    // Organic meat gradient with natural fiber noise
    const noise = Math.sin(x * 0.1) * 8 + Math.cos(y * 0.15) * 6;
    const r = Math.min(255, Math.max(0, 220 + noise));
    const g = Math.min(255, Math.max(0, 150 + noise * 0.7));
    const b = Math.min(255, Math.max(0, 160 + noise * 0.5));
    foodPixels[idx] = r;
    foodPixels[idx + 1] = g;
    foodPixels[idx + 2] = b;
    foodPixels[idx + 3] = 255;
  }
}

const foodRes = MLEngine.predict(foodPixels, width, height, { tempC: 3.5, humidity: 62 }, 'chicken');
console.log('Real Food Result:', {
  isFood: foodRes.isFood,
  verdict: foodRes.verdict,
  confidence: foodRes.confidence,
  category: foodRes.foodDomain ? foodRes.foodDomain.detectedCategory : 'none'
});

// Non-Food: Keyboard grid
const kbdPixels = new Uint8ClampedArray(width * height * 4);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const idx = (y * width + x) * 4;
    const isKeyBorder = (x % 15 === 0) || (y % 15 === 0);
    const val = isKeyBorder ? 220 : 30;
    kbdPixels[idx] = val;
    kbdPixels[idx + 1] = val;
    kbdPixels[idx + 2] = val;
    kbdPixels[idx + 3] = 255;
  }
}

const kbdRes = MLEngine.predict(kbdPixels, width, height, { tempC: 3.5, humidity: 62 }, 'chicken');
console.log('Keyboard Non-Food Result:', {
  isFood: kbdRes.isFood,
  verdict: kbdRes.verdict,
  confidence: kbdRes.confidence,
  subType: kbdRes.foodDomain ? kbdRes.foodDomain.subType : 'none'
});
