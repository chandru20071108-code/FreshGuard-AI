#include <Wire.h>
#include "DHT.h"

// ================= DHT22 =================
#define DHTPIN 4
#define DHTTYPE DHT22

DHT dht(DHTPIN, DHTTYPE);

// ================= LEDs =================
#define GREEN_LED 18
#define RED_LED 19

// ================= BUZZER =================
#define BUZZER_PIN 23

// Temperature limit
#define TEMP_LIMIT 31.0

// ================= LCD =================
#define LCD_ADDR 0x3E
#define SDA_PIN 21
#define SCL_PIN 22

// ---------- LCD Command ----------
void lcdCommand(uint8_t cmd) {
  Wire.beginTransmission(LCD_ADDR);
  Wire.write(0x00);
  Wire.write(cmd);
  Wire.endTransmission();
  delay(2);
}

// ---------- LCD Data ----------
void lcdData(uint8_t data) {
  Wire.beginTransmission(LCD_ADDR);
  Wire.write(0x40);
  Wire.write(data);
  Wire.endTransmission();
  delay(1);
}

// ---------- LCD Print ----------
void lcdPrint(const char *text) {
  while (*text) {
    lcdData(*text++);
  }
}

// ---------- LCD Cursor ----------
void lcdSetCursor(uint8_t row, uint8_t col) {
  uint8_t address = (row == 0) ? (0x80 + col) : (0xC0 + col);
  lcdCommand(address);
}

// ---------- LCD Clear ----------
void lcdClear() {
  lcdCommand(0x01);
  delay(5);
}

// ================= SETUP =================
void setup() {
  Serial.begin(115200);

  dht.begin();

  pinMode(GREEN_LED, OUTPUT);
  pinMode(RED_LED, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  digitalWrite(GREEN_LED, HIGH);
  digitalWrite(RED_LED, LOW);
  noTone(BUZZER_PIN);

  Wire.begin(SDA_PIN, SCL_PIN);

  // ST7032 LCD initialization
  lcdCommand(0x38);
  lcdCommand(0x39);
  lcdCommand(0x14);
  lcdCommand(0x70);
  lcdCommand(0x56);
  lcdCommand(0x6C);
  delay(200);

  lcdCommand(0x38);
  lcdCommand(0x0C);
  lcdClear();
  lcdCommand(0x06);

  lcdSetCursor(0, 0);
  lcdPrint("DHT22 SENSOR");
  lcdSetCursor(1, 0);
  lcdPrint("Starting...");
  delay(2000);
  lcdClear();
}

// ================= LOOP =================
void loop() {
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();

  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("DHT22 ERROR!");
    digitalWrite(GREEN_LED, LOW);
    digitalWrite(RED_LED, LOW);
    noTone(BUZZER_PIN);

    lcdClear();
    lcdSetCursor(0, 0);
    lcdPrint("DHT22 ERROR!");
    lcdSetCursor(1, 0);
    lcdPrint("Check Sensor");
    delay(2000);
    return;
  }

  bool isHighTemp = (temperature > TEMP_LIMIT);

  if (isHighTemp) {
    digitalWrite(GREEN_LED, LOW);
    digitalWrite(RED_LED, HIGH);
    tone(BUZZER_PIN, 2000);
    Serial.println("STATUS: HIGH TEMP!");
    Serial.println("RED LED + BUZZER ON");
  } else {
    digitalWrite(GREEN_LED, HIGH);
    digitalWrite(RED_LED, LOW);
    noTone(BUZZER_PIN);
    Serial.println("STATUS: NORMAL");
    Serial.println("GREEN LED ON");
  }

  // Plain-text telemetry output
  Serial.print("Temperature: ");
  Serial.print(temperature, 1);
  Serial.println(" C");

  Serial.print("Humidity: ");
  Serial.print(humidity, 1);
  Serial.println(" %");

  // Dual output: structured JSON stream for ultra-low latency dashboard graphs
  Serial.print("{\"temp_c\":"); Serial.print(temperature, 1);
  Serial.print(",\"humidity\":"); Serial.print(humidity, 1);
  Serial.print(",\"buzzer\":"); Serial.print(isHighTemp ? 1 : 0);
  Serial.println("}");

  Serial.println("--------------------");

  // LCD display update
  lcdClear();
  lcdSetCursor(0, 0);
  lcdPrint("Temp: ");
  char tempText[10];
  dtostrf(temperature, 4, 1, tempText);
  lcdPrint(tempText);
  lcdPrint(" C");

  lcdSetCursor(1, 0);
  lcdPrint("Hum: ");
  char humText[10];
  dtostrf(humidity, 4, 1, humText);
  lcdPrint(humText);
  lcdPrint(" %");

  delay(2000);
}
