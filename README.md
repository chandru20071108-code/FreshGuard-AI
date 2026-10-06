# FreshTrack AI - IoT Food Spoilage & Freshness Compliance System

A real-time Food Spoilage & Freshness Detection system powered by an **ESP32** microcontroller, **MQ-137** (Ammonia / $\text{NH}_3$) gas sensor, and an **AI/ML Spoilage Classification Engine**.

---

## 🛠️ Hardware Overview

| Component | Function |
| :--- | :--- |
| **ESP32 DevKit V1** | Reads analog sensor signals (12-bit ADC), performs oversampling noise reduction, and streams telemetry over USB Serial (115200 baud). |
| **MQ-137 Gas Sensor** | High-sensitivity metal-oxide semiconductor ($\text{SnO}_2$) tuned for volatile amines and Ammonia ($\text{NH}_3$). |
| **Breadboard & Jumpers** | Interconnects power rails and analog signal lines. |
| **Sealed Food Container** | Controlled chamber providing headspace volume for volatile gas accumulation. |

### Wiring Pinout

| MQ-137 Pin | ESP32 Pin | Description |
| :--- | :--- | :--- |
| **VCC** | **VIN (5V)** | Powers internal heating coil ($\sim 5\text{V}$, $150\text{mA}$) |
| **GND** | **GND** | Common ground reference |
| **AOUT** | **GPIO 34 (ADC1_CH6)** | Analog voltage input ($0 - 3.3\text{V}$) |
| **Micro-USB** | **PC / Browser** | Streams Web Serial packets directly into the UI |

> **Calibration Note:** Allow the MQ-137 internal heater coil to preheat for 5–10 minutes in clean air before initial measurement to obtain a steady baseline clean air resistance ($R_0 \approx 32\,\text{k}\Omega$).

---

## 🚀 Execution & Spoilage Pipeline

$$\text{Food Sample} \longrightarrow \text{Headspace Gas Released} \longrightarrow \text{MQ-137 Sensor} \longrightarrow \text{ESP32 ADC} \longrightarrow \text{AI Engine} \longrightarrow \text{Decision}$$

### Spoilage Classification Stages

1. 🟢 **FRESH ($< 15\text{–}20\,\text{PPM}$)**
   - Volatile basic nitrogen (TVB-N) within basal organic limits.
   - **Action:** Safe for normal refrigerated storage ($4^\circ\text{C}$). Estimated shelf life: $48\text{--}72\text{ hours}$.

2. 🟡 **CONSUME SOON ($15\text{--}35\,\text{PPM}$)**
   - Early exponential bacterial proteolysis detected (putrescine, cadaverine, $\text{NH}_3$).
   - **Action:** Cook immediately at $>75^\circ\text{C}$ ($165^\circ\text{F}$) core temperature or deep-freeze ($-18^\circ\text{C}$) today. Safe for consumption if heated thoroughly.

3. 🔴 **SPOILED ($> 35\text{–}45\,\text{PPM}$)**
   - Critical bacterial breakdown and enterotoxin formation.
   - **Action:** **DO NOT CONSUME.** Quarantine batch, record HACCP condemnation in audit log, and route to composting/waste disposal.

---

## 💻 How to Run the Web Dashboard

1. **Directly in Browser:**
   - Double-click or open `index.html` in **Google Chrome** or **Microsoft Edge**.
2. **With Local Server (Optional):**
   ```bash
   npx serve .
   # or
   python -m http.server 3000
   ```
3. **Connecting Real ESP32:**
   - Flash `esp32_firmware/esp32_mq137.ino` via Arduino IDE.
   - Plug the ESP32 into your computer USB port.
   - Click **"Connect ESP32 (USB)"** in the top navigation bar and select your COM port.
4. **Running Simulation / Demo:**
   - The UI runs high-fidelity simulation by default, allowing you to test Chicken, Fish, Beef, and Dairy degradation curves, jump stages, and export compliance CSV logs.
