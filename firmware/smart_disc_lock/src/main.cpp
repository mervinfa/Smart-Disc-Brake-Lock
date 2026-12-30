#include <Arduino.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <ArduinoJson.h>

#if __has_include("secrets.h")
#include "secrets.h"
#else
#include "secrets.example.h"
#endif

static constexpr uint8_t PIN_LIMIT_SWITCH = 14;
static constexpr uint8_t PIN_VIBRATION = 27;
static constexpr uint8_t PIN_SIREN = 26;
static constexpr uint8_t PIN_BATTERY_ADC = 34;

static constexpr uint32_t DEBOUNCE_MS = 50;
static constexpr uint32_t VIBRATION_WINDOW_MS = 2000;
static constexpr uint8_t VIBRATION_THRESHOLD = 3;
static constexpr uint32_t ALARM_AUTO_OFF_MS = 15000;
static constexpr uint32_t ALARM_COOLDOWN_MS = 3000;
static constexpr uint32_t HEARTBEAT_INTERVAL_MS = 300000;

static constexpr uint32_t POLL_ALARM_MS = 2000;
static constexpr uint32_t POLL_LOCKED_MS = 15000;
static constexpr uint32_t POLL_UNLOCKED_MS = 30000;

Preferences prefs;

volatile uint32_t vibPulseCount = 0;
volatile uint32_t vibWindowStartMs = 0;

bool isLocked = false;
bool isAlarmActive = false;
bool isProtectionEnabled = true;
uint32_t alarmStartMs = 0;
uint32_t cooldownUntilMs = 0;

bool lastRawLock = false;
uint32_t lastLockChangeMs = 0;

String pendingAlarmReason;
String pendingAckCommand;
volatile bool stateDirty = true;

SemaphoreHandle_t stateMutex;

void IRAM_ATTR onVibrationPulse() {
  uint32_t now = millis();
  if (now - vibWindowStartMs > VIBRATION_WINDOW_MS) {
    vibWindowStartMs = now;
    vibPulseCount = 1;
  } else {
    vibPulseCount++;
  }
}

float readBatteryVoltage() {
  uint32_t raw = analogRead(PIN_BATTERY_ADC);
  // Pembagi tegangan 100k/100k (sementara, wajib dikalibrasi ulang).
  return (raw / 4095.0f) * 3.3f * 2.0f;
}

int voltageToPercent(float voltage) {
  float normalized = (voltage - 3.2f) / (4.2f - 3.2f);
  if (normalized < 0.0f) normalized = 0.0f;
  if (normalized > 1.0f) normalized = 1.0f;
  return static_cast<int>(roundf(normalized * 100.0f));
}

void setAlarmOff(const char* reason) {
  isAlarmActive = false;
  digitalWrite(PIN_SIREN, LOW);
  cooldownUntilMs = millis() + ALARM_COOLDOWN_MS;
  xSemaphoreTake(stateMutex, portMAX_DELAY);
  pendingAlarmReason = reason;
  stateDirty = true;
  xSemaphoreGive(stateMutex);
}

void setProtection(bool enabled) {
  if (isProtectionEnabled == enabled) return;
  isProtectionEnabled = enabled;
  prefs.putBool("prot", enabled);
  if (!enabled && isAlarmActive) {
    setAlarmOff("PROTECTION_OFF");
  } else {
    xSemaphoreTake(stateMutex, portMAX_DELAY);
    stateDirty = true;
    xSemaphoreGive(stateMutex);
  }
}

void applyCommand(const String& cmd) {
  if (cmd == "MATIKAN_ALARM") {
    if (isAlarmActive) {
      setAlarmOff("COMMAND");
    }
  } else if (cmd == "SET_PROTECTION_ON") {
    setProtection(true);
  } else if (cmd == "SET_PROTECTION_OFF") {
    setProtection(false);
  } else {
    return;
  }
  xSemaphoreTake(stateMutex, portMAX_DELAY);
  pendingAckCommand = cmd;
  stateDirty = true;
  xSemaphoreGive(stateMutex);
}

void networkTask(void* /*pvParameters*/) {
  uint32_t lastPostMs = 0;
  uint32_t lastPollMs = 0;
  uint32_t backoffMs = 2000;
  uint32_t nextRetryMs = 0;

  WiFiClientSecure client;
  client.setCACert(ROOT_CA_PEM);

  for (;;) {
    if (WiFi.status() != WL_CONNECTED) {
      WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
      vTaskDelay(pdMS_TO_TICKS(5000));
      continue;
    }

    uint32_t now = millis();
    bool needPost = false;
    bool lockedSnap = false;
    bool alarmSnap = false;
    bool protSnap = true;
    String reasonSnap;
    String ackSnap;

    xSemaphoreTake(stateMutex, portMAX_DELAY);
    if ((stateDirty || (now - lastPostMs >= HEARTBEAT_INTERVAL_MS)) && now >= nextRetryMs) {
      needPost = true;
      lockedSnap = isLocked;
      alarmSnap = isAlarmActive;
      protSnap = isProtectionEnabled;
      reasonSnap = pendingAlarmReason;
      ackSnap = pendingAckCommand;
    }
    xSemaphoreGive(stateMutex);

    if (needPost) {
      HTTPClient http;
      http.begin(client, FUNCTION_URL);
      http.addHeader("Content-Type", "application/json");
      http.addHeader("x-device-id", DEVICE_ID);
      http.addHeader("x-device-key", DEVICE_API_KEY);

      float voltage = readBatteryVoltage();
      JsonDocument doc;
      doc["status_kunci"] = lockedSnap ? 1 : 0;
      doc["status_getar"] = alarmSnap ? 1 : 0;
      doc["protection_enabled"] = protSnap ? 1 : 0;
      doc["baterai"] = voltageToPercent(voltage);
      doc["voltage"] = roundf(voltage * 100.0f) / 100.0f;
      if (reasonSnap.length() > 0) doc["alarm_reason"] = reasonSnap;
      if (ackSnap.length() > 0) doc["ack_command"] = ackSnap;

      String body;
      serializeJson(doc, body);
      int code = http.POST(body);
      http.end();

      if (code >= 200 && code < 300) {
        lastPostMs = millis();
        backoffMs = 2000;
        nextRetryMs = 0;
        xSemaphoreTake(stateMutex, portMAX_DELAY);
        stateDirty = false;
        if (pendingAlarmReason == reasonSnap) pendingAlarmReason = "";
        if (pendingAckCommand == ackSnap) pendingAckCommand = "";
        xSemaphoreGive(stateMutex);
      } else {
        nextRetryMs = millis() + backoffMs;
        if (backoffMs < 30000) backoffMs *= 2;
      }
    }

    uint32_t pollInterval = isAlarmActive ? POLL_ALARM_MS : (isLocked ? POLL_LOCKED_MS : POLL_UNLOCKED_MS);
    if (now - lastPollMs >= pollInterval) {
      lastPollMs = now;
      HTTPClient http;
      http.begin(client, FUNCTION_URL);
      http.addHeader("x-device-id", DEVICE_ID);
      http.addHeader("x-device-key", DEVICE_API_KEY);
      int code = http.GET();
      if (code >= 200 && code < 300) {
        String resp = http.getString();
        JsonDocument doc;
        if (deserializeJson(doc, resp) == DeserializationError::Ok && !doc["command"].isNull()) {
          applyCommand(doc["command"].as<String>());
        }
      }
      http.end();
    }

    vTaskDelay(pdMS_TO_TICKS(100));
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_LIMIT_SWITCH, INPUT_PULLUP);
  pinMode(PIN_VIBRATION, INPUT);
  pinMode(PIN_SIREN, OUTPUT);
  digitalWrite(PIN_SIREN, LOW);

  prefs.begin("smartlock", false);
  isProtectionEnabled = prefs.getBool("prot", true);

  isLocked = (digitalRead(PIN_LIMIT_SWITCH) == LOW);
  lastRawLock = isLocked;
  lastLockChangeMs = millis();

  stateMutex = xSemaphoreCreateMutex();
  attachInterrupt(digitalPinToInterrupt(PIN_VIBRATION), onVibrationPulse, RISING);

  WiFi.mode(WIFI_STA);
  WiFi.setSleep(true);

  xTaskCreatePinnedToCore(networkTask, "networkTask", 8192, nullptr, 1, nullptr, 0);
}

void loop() {
  uint32_t now = millis();

  bool rawLock = (digitalRead(PIN_LIMIT_SWITCH) == LOW);
  if (rawLock != lastRawLock) {
    lastRawLock = rawLock;
    lastLockChangeMs = now;
  }
  if ((now - lastLockChangeMs >= DEBOUNCE_MS) && (rawLock != isLocked)) {
    isLocked = rawLock;
    if (!isLocked && isAlarmActive) {
      setAlarmOff("UNLOCKED");
    } else {
      xSemaphoreTake(stateMutex, portMAX_DELAY);
      stateDirty = true;
      xSemaphoreGive(stateMutex);
    }
  }

  if (isAlarmActive && (now - alarmStartMs >= ALARM_AUTO_OFF_MS)) {
    setAlarmOff("TIMEOUT");
  }

  if (!isAlarmActive && isLocked && isProtectionEnabled && (now >= cooldownUntilMs)) {
    noInterrupts();
    uint32_t count = vibPulseCount;
    uint32_t winStart = vibWindowStartMs;
    interrupts();

    if (count >= VIBRATION_THRESHOLD && (now - winStart <= VIBRATION_WINDOW_MS)) {
      noInterrupts();
      vibPulseCount = 0;
      interrupts();
      isAlarmActive = true;
      alarmStartMs = now;
      digitalWrite(PIN_SIREN, HIGH);
      xSemaphoreTake(stateMutex, portMAX_DELAY);
      stateDirty = true;
      xSemaphoreGive(stateMutex);
    }
  }
}
