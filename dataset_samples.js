/**
 * FreshTrack AI - Built-in Visual Food Spoilage Dataset Samples
 * Generates realistic visual samples with authentic colorimetric & fungal characteristics:
 * 1. Fresh Chicken Breast (Healthy pink/white myoglobin hue)
 * 2. Spoiled Chicken (Oxidized metmyoglobin grayish-green discoloration)
 * 3. Fresh Salmon / Fish Fillet (Carotenoid vibrant salmon-pink)
 * 4. Spoiled Fish Fillet (Dull brownish-gray proteolysis breakdown)
 * 5. Fresh Cheese / Dairy (Clean creamy ivory-yellow)
 * 6. Moldy Spoiled Cheese / Bread (Fungal green/black mycelium colonies)
 */

const DATASET_SAMPLES = {
  fresh_chicken: {
    id: 'DS-CHK-01',
    name: 'Fresh Chicken Breast',
    category: 'chicken',
    expectedVerdict: 'FRESH',
    description: 'Uniform healthy pinkish myoglobin tone, firm surface texture, zero oxidation or bacterial biofilm.',
    colorMetric: { freshPigment: 92, oxidation: 8, mold: 0 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      // Studio plate background
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, 480, 360);

      // Plate
      ctx.beginPath();
      ctx.ellipse(240, 180, 200, 150, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      // Fresh chicken fillet shape
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(130, 190);
      ctx.bezierCurveTo(120, 120, 240, 90, 330, 130);
      ctx.bezierCurveTo(390, 160, 370, 240, 280, 260);
      ctx.bezierCurveTo(190, 270, 140, 240, 130, 190);
      ctx.closePath();

      // Fresh tender pink gradient
      const grad = ctx.createLinearGradient(140, 120, 340, 250);
      grad.addColorStop(0, '#fbcfe8'); // Healthy light pink
      grad.addColorStop(0.4, '#fda4af'); // Rosy center
      grad.addColorStop(0.8, '#ffe4e6'); // Tender edge
      ctx.fillStyle = grad;
      ctx.fill();

      // Fiber lines & natural sheen
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(160 + i * 20, 140 + i * 5);
        ctx.quadraticCurveTo(240 + i * 15, 170 + i * 6, 300 + i * 8, 200 + i * 5);
        ctx.stroke();
      }

      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  },

  spoiled_chicken: {
    id: 'DS-CHK-02',
    name: 'Spoiled Chicken Breast',
    category: 'chicken',
    expectedVerdict: 'SPOILED',
    description: 'Advanced metmyoglobin & sulfmyoglobin oxidation: dull greenish-gray tone, surface drying and microbial slime.',
    colorMetric: { freshPigment: 24, oxidation: 76, mold: 8 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, 480, 360);

      // Plate
      ctx.beginPath();
      ctx.ellipse(240, 180, 200, 150, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      // Spoiled fillet shape
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(130, 190);
      ctx.bezierCurveTo(120, 120, 240, 90, 330, 130);
      ctx.bezierCurveTo(390, 160, 370, 240, 280, 260);
      ctx.bezierCurveTo(190, 270, 140, 240, 130, 190);
      ctx.closePath();

      // Decomposed greenish-gray oxidized gradient
      const grad = ctx.createLinearGradient(140, 120, 340, 250);
      grad.addColorStop(0, '#9ca3af'); // Dull gray
      grad.addColorStop(0.3, '#84cc16'); // Greenish-yellow sulfur microbial tint
      grad.addColorStop(0.65, '#78716c'); // Oxidized metmyoglobin brown
      grad.addColorStop(1, '#a8a29e');
      ctx.fillStyle = grad;
      ctx.fill();

      // Surface bacterial slime patches
      ctx.fillStyle = 'rgba(101, 163, 13, 0.45)'; // Greenish slime
      ctx.beginPath();
      ctx.ellipse(220, 170, 45, 25, 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(290, 200, 35, 18, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(68, 64, 60, 0.5)'; // Dark necrosis spot
      ctx.beginPath();
      ctx.ellipse(190, 210, 20, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  },

  fresh_fish: {
    id: 'DS-FSH-01',
    name: 'Fresh Salmon Fillet',
    category: 'fish',
    expectedVerdict: 'FRESH',
    description: 'Vibrant astaxanthin coral-orange color, clear white lipid marbling, glossy firm muscle tissue.',
    colorMetric: { freshPigment: 95, oxidation: 5, mold: 0 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, 480, 360);

      // Plate
      ctx.beginPath();
      ctx.ellipse(240, 180, 200, 150, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      // Salmon fillet cut
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(140, 150);
      ctx.lineTo(340, 140);
      ctx.lineTo(330, 240);
      ctx.lineTo(130, 230);
      ctx.closePath();

      // Rich salmon orange
      const grad = ctx.createLinearGradient(140, 140, 340, 240);
      grad.addColorStop(0, '#f97316'); // Coral orange
      grad.addColorStop(0.5, '#fb923c'); // Astaxanthin glow
      grad.addColorStop(1, '#ea580c');
      ctx.fillStyle = grad;
      ctx.fill();

      // Clean white connective marbling lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 3;
      for (let x = 160; x < 330; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, 145);
        ctx.quadraticCurveTo(x + 10, 190, x - 5, 235);
        ctx.stroke();
      }

      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  },

  spoiled_fish: {
    id: 'DS-FSH-02',
    name: 'Spoiled Fish Fillet',
    category: 'fish',
    expectedVerdict: 'SPOILED',
    description: 'Loss of carotenoids, muddy brownish-gray oxidation, breakdown of lipid bands into dull yellow slime.',
    colorMetric: { freshPigment: 18, oxidation: 82, mold: 12 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, 480, 360);

      // Plate
      ctx.beginPath();
      ctx.ellipse(240, 180, 200, 150, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      // Fillet cut
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(140, 150);
      ctx.lineTo(340, 140);
      ctx.lineTo(330, 240);
      ctx.lineTo(130, 230);
      ctx.closePath();

      // Dull oxidized mud-brown/gray
      const grad = ctx.createLinearGradient(140, 140, 340, 240);
      grad.addColorStop(0, '#78716c'); // Brownish gray
      grad.addColorStop(0.5, '#a16207'); // Oxidized dull brown
      grad.addColorStop(1, '#57534e');
      ctx.fillStyle = grad;
      ctx.fill();

      // Muddy degraded marbling
      ctx.strokeStyle = 'rgba(202, 138, 4, 0.4)';
      ctx.lineWidth = 3;
      for (let x = 160; x < 330; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, 145);
        ctx.quadraticCurveTo(x + 10, 190, x - 5, 235);
        ctx.stroke();
      }

      // Bacterial gray-brown blotches
      ctx.fillStyle = 'rgba(68, 64, 60, 0.6)';
      ctx.beginPath();
      ctx.ellipse(210, 180, 40, 20, 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  },

  fresh_cheese: {
    id: 'DS-CHS-01',
    name: 'Fresh Cheddar Cheese',
    category: 'cheese',
    expectedVerdict: 'FRESH',
    description: 'Clean uniform golden-ivory hue, smooth surface, zero mold mycelium or fungal colonies.',
    colorMetric: { freshPigment: 96, oxidation: 4, mold: 0 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, 480, 360);

      // Plate
      ctx.beginPath();
      ctx.ellipse(240, 180, 200, 150, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      // Cheese wedge
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(170, 130);
      ctx.lineTo(310, 150);
      ctx.lineTo(240, 250);
      ctx.closePath();

      const grad = ctx.createLinearGradient(170, 130, 240, 250);
      grad.addColorStop(0, '#fef08a'); // Clean creamy yellow
      grad.addColorStop(1, '#fde047');
      ctx.fillStyle = grad;
      ctx.fill();

      // Side cut depth
      ctx.beginPath();
      ctx.moveTo(310, 150);
      ctx.lineTo(330, 165);
      ctx.lineTo(255, 260);
      ctx.lineTo(240, 250);
      ctx.closePath();
      ctx.fillStyle = '#eab308';
      ctx.fill();

      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  },

  moldy_cheese: {
    id: 'DS-CHS-02',
    name: 'Moldy Spoiled Cheese',
    category: 'cheese',
    expectedVerdict: 'SPOILED',
    description: 'Severe Penicillium fungal mold outbreak: green, black, and white spore mycelium colonies covering surface.',
    colorMetric: { freshPigment: 15, oxidation: 45, mold: 88 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, 480, 360);

      // Plate
      ctx.beginPath();
      ctx.ellipse(240, 180, 200, 150, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      // Cheese wedge
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(170, 130);
      ctx.lineTo(310, 150);
      ctx.lineTo(240, 250);
      ctx.closePath();

      ctx.fillStyle = '#ca8a04'; // Darkened spoiled yellow
      ctx.fill();

      // Fungal Mold Clusters (Penicillium green & Aspergillus black)
      const moldSpots = [
        { x: 220, y: 160, r: 24, c: '#15803d' }, // Dark green
        { x: 205, y: 150, r: 16, c: '#14532d' }, // Deep mold green
        { x: 250, y: 180, r: 28, c: '#166534' },
        { x: 265, y: 195, r: 18, c: '#0f172a' }, // Black spore center
        { x: 215, y: 205, r: 22, c: '#15803d' },
        { x: 230, y: 225, r: 15, c: '#1e293b' },
        { x: 275, y: 165, r: 14, c: '#f1f5f9' }  // White fuzzy mycelium halo
      ];

      moldSpots.forEach(m => {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.c;
        ctx.fill();
      });

      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  },

  fresh_bread: {
    id: 'DS-BRD-01',
    name: 'Fresh Golden Bread',
    category: 'bread',
    expectedVerdict: 'FRESH',
    description: 'Fresh artisanal baked loaf: rich golden-honey crust, soft airy ivory-cream crumb, zero mold spores.',
    colorMetric: { freshPigment: 94, oxidation: 6, mold: 0 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      // Kitchen wooden board
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, 480, 360);

      // Plate
      ctx.beginPath();
      ctx.ellipse(240, 180, 200, 150, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      // Bread Loaf Shape
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(240, 180, 130, 80, 0, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(240, 160, 20, 240, 180, 120);
      grad.addColorStop(0, '#fde68a'); // Warm golden center
      grad.addColorStop(0.6, '#d97706'); // Baked crust
      grad.addColorStop(1, '#92400e'); // Deep brown crust edge
      ctx.fillStyle = grad;
      ctx.fill();

      // Baker scoring slashes
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 4;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(240 + i * 40 - 15, 140);
        ctx.quadraticCurveTo(240 + i * 40, 180, 240 + i * 40 + 15, 220);
        ctx.stroke();
      }

      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  },

  moldy_bread: {
    id: 'DS-BRD-02',
    name: 'Moldy Spoiled Bread',
    category: 'bread',
    expectedVerdict: 'SPOILED',
    description: 'Advanced fungal spoilage: invasive Penicillium & Rhizopus mold mycelium clusters covering crust and crumb.',
    colorMetric: { freshPigment: 18, oxidation: 45, mold: 78 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, 480, 360);

      // Plate
      ctx.beginPath();
      ctx.ellipse(240, 180, 200, 150, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      // Stale discolored bread base
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(240, 180, 130, 80, 0, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(240, 160, 20, 240, 180, 120);
      grad.addColorStop(0, '#a3a3a3'); // Stale grayish center
      grad.addColorStop(0.6, '#78716c'); // Discolored crust
      grad.addColorStop(1, '#44403c');
      ctx.fillStyle = grad;
      ctx.fill();

      // Fungal Mold Spore Patches (Green, Dark Teal, Black spores, White fuzzy mycelium)
      const moldColonies = [
        { x: 210, y: 160, r: 32, c: '#15803d' }, // Dark green mold
        { x: 190, y: 150, r: 22, c: '#14532d' },
        { x: 250, y: 170, r: 36, c: '#166534' },
        { x: 275, y: 185, r: 26, c: '#0f172a' }, // Black mold spot (Rhizopus)
        { x: 230, y: 200, r: 28, c: '#15803d' },
        { x: 170, y: 190, r: 18, c: '#047857' }, // Blue-green mold
        { x: 285, y: 160, r: 16, c: '#f1f5f9' }, // Fuzzy white mycelium
        { x: 220, y: 220, r: 14, c: '#f8fafc' }
      ];

      moldColonies.forEach(m => {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.c;
        ctx.fill();
      });

      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  },

  keyboard_desk: {
    id: 'DS-NON-01',
    name: 'Laptop Keyboard & Desk',
    category: 'non_food',
    expectedVerdict: 'NOT_FOOD',
    description: 'Non-Food Object: Black keycaps arranged in an orthogonal grid with dark plastic housing and zero biological food matrix.',
    colorMetric: { freshPigment: 0, oxidation: 0, mold: 0 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      // Desk wood/laminate background
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, 0, 480, 360);

      // Laptop body
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(40, 40, 400, 280);

      // Keyboard recessed well
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(60, 60, 360, 160);

      // Keycaps grid (geometric non-food signature)
      const rows = 4;
      const cols = 9;
      const keyW = 32;
      const keyH = 28;
      const gap = 6;

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const kx = 75 + c * (keyW + gap);
          const ky = 75 + r * (keyH + gap);
          ctx.fillRect(kx, ky, keyW, keyH);
          ctx.strokeRect(kx, ky, keyW, keyH);

          // Key legend dot
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(kx + 6, ky + 6, 8, 4);
          ctx.fillStyle = '#1e293b';
        }
      }

      // Trackpad
      ctx.strokeStyle = '#475569';
      ctx.strokeRect(170, 240, 140, 70);

      return canvas.toDataURL('image/jpeg', 0.92);
    }
  },

  smartphone_device: {
    id: 'DS-NON-02',
    name: 'Smartphone Device',
    category: 'non_food',
    expectedVerdict: 'NOT_FOOD',
    description: 'Non-Food Object: Flat glass touchscreen with black bezel and metallic rim. Non-biological synthetic construction.',
    colorMetric: { freshPigment: 0, oxidation: 0, mold: 0 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      // Office tabletop
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 0, 480, 360);

      // Phone body
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(160, 40, 160, 280, 20);
      ctx.fillStyle = '#090d16';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#475569';
      ctx.stroke();

      // Screen glass
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(170, 60, 140, 240);

      // Screen reflection sheen
      const grad = ctx.createLinearGradient(170, 60, 310, 300);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
      grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.02)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(170, 60, 140, 240);

      // Camera notch
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(240, 50, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  },

  human_hand: {
    id: 'DS-NON-03',
    name: 'Human Hand / Bare Skin',
    category: 'non_food',
    expectedVerdict: 'NOT_FOOD',
    description: 'Non-Food Target: Human skin and fingers detected without food substance. Excluded from meat spoilage analysis.',
    colorMetric: { freshPigment: 0, oxidation: 0, mold: 0 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      // Tabletop background
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, 480, 360);

      // Hand palm & fingers shape
      ctx.save();
      ctx.fillStyle = '#d49b78'; // Natural skin tone
      ctx.beginPath();

      // Palm
      ctx.ellipse(240, 220, 70, 80, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fingers
      const fingerX = [185, 220, 255, 290];
      const fingerHeights = [90, 110, 105, 80];
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.roundRect(fingerX[i] - 12, 170 - fingerHeights[i], 24, fingerHeights[i] + 30, 12);
        ctx.fill();
      }

      // Thumb
      ctx.beginPath();
      ctx.ellipse(160, 230, 16, 40, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  },

  fresh_bread: {
    id: 'DS-BRD-01',
    name: 'Fresh Baked Bread Loaf',
    category: 'bread',
    expectedVerdict: 'FRESH',
    description: 'Warm golden-brown baked crust, clean airy white crumb, zero fungal spore mycelium.',
    colorMetric: { freshPigment: 94, oxidation: 6, mold: 0 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      // Studio plate background
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 480, 360);

      // Cutting board
      ctx.fillStyle = '#e2d4be';
      ctx.beginPath();
      ctx.roundRect(60, 40, 360, 280, 16);
      ctx.fill();
      ctx.strokeStyle = '#cbba9e';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Golden bread loaf
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(240, 175, 130, 75, 0, 0, Math.PI * 2);
      const loafGrad = ctx.createLinearGradient(140, 110, 340, 240);
      loafGrad.addColorStop(0, '#c2853d');
      loafGrad.addColorStop(0.4, '#e0a962');
      loafGrad.addColorStop(0.8, '#d49646');
      loafGrad.addColorStop(1, '#9e6224');
      ctx.fillStyle = loafGrad;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#7c4a16';
      ctx.stroke();

      // Bread crust slash scores
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(240 + i * 40 - 15, 140);
        ctx.lineTo(240 + i * 40 + 15, 205);
        ctx.stroke();
      }

      // Flour dusting
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.ellipse(240, 160, 90, 40, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  },

  moldy_bread: {
    id: 'DS-BRD-02',
    name: 'Moldy Spoiled Bread',
    category: 'bread',
    expectedVerdict: 'SPOILED',
    description: 'Severe Rhizopus & Penicillium blue-green/dark mold colonies growing on staling bread crust.',
    colorMetric: { freshPigment: 18, oxidation: 35, mold: 47 },
    generateImage: function() {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      // Studio plate background
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 480, 360);

      // Cutting board
      ctx.fillStyle = '#dcd3c7';
      ctx.beginPath();
      ctx.roundRect(60, 40, 360, 280, 16);
      ctx.fill();

      // Stale brownish bread loaf
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(240, 175, 130, 75, 0, 0, Math.PI * 2);
      const loafGrad = ctx.createLinearGradient(140, 110, 340, 240);
      loafGrad.addColorStop(0, '#8c6840');
      loafGrad.addColorStop(0.5, '#a47e52');
      loafGrad.addColorStop(1, '#684d2f');
      ctx.fillStyle = loafGrad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#4a3720';
      ctx.stroke();

      // Fungal green & blue-black mold clusters (Rhizopus / Penicillium)
      const moldClusters = [
        { x: 190, y: 155, r: 24, c: '#234e3e' },
        { x: 215, y: 145, r: 30, c: '#1d5a44' },
        { x: 250, y: 165, r: 35, c: '#134032' },
        { x: 285, y: 150, r: 28, c: '#1e523f' },
        { x: 230, y: 190, r: 32, c: '#173c30' },
        { x: 270, y: 195, r: 25, c: '#1b4d3a' },
        { x: 175, y: 180, r: 18, c: '#2b5e4c' },
        { x: 310, y: 175, r: 20, c: '#1f4738' }
      ];

      moldClusters.forEach(m => {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.c;
        ctx.fill();

        // Fuzzy mycelium halo
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r + 5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(74, 128, 105, 0.35)';
        ctx.fill();

        // Dark spore centers
        ctx.beginPath();
        ctx.arc(m.x - 3, m.y - 2, m.r * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#0b241c';
        ctx.fill();
      });

      ctx.restore();
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  }
};

// Pre-generate dataURLs for lightning-fast switching and attach globally
for (const key in DATASET_SAMPLES) {
  try {
    DATASET_SAMPLES[key].dataUrl = DATASET_SAMPLES[key].generateImage();
    DATASET_SAMPLES[key].label = DATASET_SAMPLES[key].name;
    DATASET_SAMPLES[key].metrics = DATASET_SAMPLES[key].colorMetric;
    DATASET_SAMPLES[key].diagnosisTitle = DATASET_SAMPLES[key].expectedVerdict === 'NOT_FOOD'
      ? 'Non-Food Object Detected'
      : (DATASET_SAMPLES[key].expectedVerdict === 'FRESH'
          ? 'Healthy Tissue Pigment Verified'
          : (DATASET_SAMPLES[key].colorMetric.mold > 20 ? 'Fungal Mold Mycelium Colonization' : 'Metmyoglobin Oxidation & Discoloration'));
    DATASET_SAMPLES[key].diagnosisDesc = DATASET_SAMPLES[key].description;
  } catch (e) {
    console.warn('Dataset generation error for', key, e);
  }
}

window.DATASET_SAMPLES = DATASET_SAMPLES;
window.FoodDatasets = { samples: DATASET_SAMPLES };
