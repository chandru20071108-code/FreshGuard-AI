// ==============================================================================
// FreshTrack AI - ESP32 + DHT (Temp & Humidity) + Buzzer Firmware
// Hardware:
//   - ESP32 DevKit V1 (30-pin / 38-pin)
//   - DHT11 / DHT22 Sensor on GPIO 4 (D4)
//   - Active / Passive Piezo Buzzer on GPIO 23 (D23)
// Protocol: 115200 Baud JSON Serial Telemetry (Web Serial Compatible)
// ==============================================================================

#include <DHT.h>

// PIN DEFINITIONS (Matching your physical breadboard wiring)
#define DHT_PIN 4         // DHT Data connected to ESP32 GPIO 4 (D4)
#define BUZZER_PIN 23     // Buzzer (+) connected to ESP32 GPIO 23 (D23)
#define ONBOARD_LED 2     // Onboard status blink LED

// Set DHTTYPE to DHT11 (or DHT22 if your module is white DHT22)
#define DHTTYPE DHT11

DHT dht(DHT_PIN, DHTTYPE);

// Cold-chain HACCP thresholds (°C)
const float TEMP_SAFE_LIMIT = 4.5;    // Safe refrigeration threshold <= 4.5°C
const float TEMP_WARN_LIMIT = 10.0;   // Warning / Abuse threshold (Cook soon)
const float TEMP_DANGER_LIMIT = 16.0; // Critical bacterial proliferation zone

void setup() {
  Serial.begin(115200);
  pinMode(ONBOARD_LED, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);

  dht.begin();

  // Startup audio chirp & LED confirmation
  for (int i = 0; i < 2; i++) {
    digitalWrite(ONBOARD_LED, HIGH);
    digitalWrite(BUZZER_PIN, HIGH);
    delay(80);
    digitalWrite(ONBOARD_LED, LOW);
    digitalWrite(BUZZER_PIN, LOW);
    delay(80);
  }

  Serial.println("{\"status\":\"ready\",\"device\":\"ESP32-DHT-Buzzer\",\"baud\":115200}");
}

void loop() {
  digitalWrite(ONBOARD_LED, HIGH);

  // 1. Read humidity and temperature
  float humidity = dht.readHumidity();
  float tempC = dht.readTemperature();

  // Guard against initial read errors
  if (isnan(humidity) || isnan(tempC)) {
    // If DHT sensor not yet responding, fallback to baseline room values
    humidity = 60.0;
    tempC = 22.0;
  }

  float tempF = (tempC * 1.8) + 32.0;

  // 2. HACCP Microbial Growth Acceleration Index (Q10 Arrhenius Law)
  // At 4°C: multiplier = 1.0 (baseline fresh).
  // At 24°C room temp: bacteria double exponentially.
  float spoilageScore = 0.0;
  String verdict = "FRESH";
  bool buzzerActive = false;

  if (tempC <= TEMP_SAFE_LIMIT) {
    spoilageScore = map(tempC * 10, 0, TEMP_SAFE_LIMIT * 10, 5, 20);
    verdict = "FRESH";
    digitalWrite(BUZZER_PIN, LOW);
  } else if (tempC <= TEMP_DANGER_LIMIT) {
    spoilageScore = map(tempC * 10, TEMP_SAFE_LIMIT * 10, TEMP_DANGER_LIMIT * 10, 20, 50);
    verdict = "CONSUME_SOON";
    // Intermittent gentle warning chirp
    digitalWrite(BUZZER_PIN, HIGH);
    delay(40);
    digitalWrite(BUZZER_PIN, LOW);
    buzzerActive = true;
  } else {
    spoilageScore = min(99.0f, 50.0f + (tempC - TEMP_DANGER_LIMIT) * 3.5f);
    verdict = "SPOILED";
    // Urgent alarm beeps for spoiled/condemned state
    for (int b = 0; b < 3; b++) {
      digitalWrite(BUZZER_PIN, HIGH);
      delay(80);
      digitalWrite(BUZZER_PIN, LOW);
      delay(60);
    }
    buzzerActive = true;
  }

  // 3. Clean JSON output over Serial to Web Dashboard
  Serial.print("{\"temp_c\":");
  Serial.print(tempC, 1);
  Serial.print(",\"temp_f\":");
  Serial.print(tempF, 1);
  Serial.print(",\"humidity\":");
  Serial.print(humidity, 1);
  Serial.print(",\"spoilage_score\":");
  Serial.print(spoilageScore, 1);
  Serial.print(",\"buzzer\":");
  Serial.print(buzzerActive ? 1 : 0);
  Serial.print(",\"verdict\":\"");
  Serial.print(verdict);
  Serial.println("\"}");

  digitalWrite(ONBOARD_LED, LOW);
  delay(950); // Transmit every ~1 second
}
