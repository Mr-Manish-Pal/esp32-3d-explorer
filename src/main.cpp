/* ======================================================================
 *  ESP32 3D EXPLORER  -  main.cpp
 *  ----------------------------------------------------------------------
 *  Board   : ESP32 DevKit V1 (ESP32-WROOM-32, 30 pin)
 *  Kaam    : ESP32 khud ek chhota web server ban jata hai.
 *            Browser me  http://<ESP-IP>  kholne par 3D board explorer khulta hai.
 *            Website ki files flash (LittleFS) me gzip hokar rakhi hoti hain.
 *
 *  FLOW (poora program ek nazar me)
 *  ----------------------------------------------------------------------
 *   setup()
 *     1. Serial + pins init
 *     2. LittleFS mount        -> website files (index.html.gz, js, css ...)
 *     3. Wi-Fi connect (STA)   -> fail ho to apna Access Point (AP) bana lo
 *     4. mDNS start            -> http://esp32lab.local
 *     5. Routes register       -> /api/status, /api/led, baaki sab = static file
 *     6. server.begin()
 *   loop()
 *     - server.handleClient()  -> browser ki requests handle karta hai
 *     - Wi-Fi watchdog + status LED
 *
 *  KAHAN KYA BADALNA HAI (quick guide)
 *  ----------------------------------------------------------------------
 *   Wi-Fi name/password, pins, port  ->  include/config.h
 *   Naya API endpoint chahiye        ->  setupRoutes()  (neeche, "ROUTES" section)
 *   Live tab ka data badhana hai     ->  handleStatus() me naya field add karo
 *                                        + web/js/ui.js me us field ko dikhao
 *   3D board / parts ki info badalna ->  web/js/data.js  (C++ ko chhuna nahi)
 *
 *  LIBRARIES: koi external library nahi. Sab Arduino-ESP32 core ke andar hai:
 *     WiFi.h      - Wi-Fi (STA + AP)
 *     WebServer.h - chhota HTTP server
 *     LittleFS.h  - flash par file system
 *     ESPmDNS.h   - esp32lab.local naam
 * ====================================================================== */

#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <LittleFS.h>
#include <ESPmDNS.h>

#include "config.h"

/* ----------------------------------------------------------------------
 *  GLOBAL OBJECTS
 * ---------------------------------------------------------------------- */
WebServer server(HTTP_PORT);          // HTTP server (port config.h me)

bool     fsReady      = false;        // LittleFS mount hua ya nahi
bool     websiteFound = false;        // /index.html.gz flash me mila ya nahi
bool     apMode       = false;        // true = ESP32 apna AP bana chuka hai
bool     ledState     = false;        // on-board LED (GPIO2) ki current state
uint32_t lastWifiCheck = 0;           // watchdog timing
uint32_t lastBlink     = 0;           // status LED timing

/* ======================================================================
 *  HELPERS
 * ====================================================================== */

/* File extension -> MIME type. Naya file type add karna ho to yahan line jodo. */
String contentTypeFor(const String &path) {
  if (path.endsWith(".html")) return "text/html; charset=utf-8";
  if (path.endsWith(".css"))  return "text/css; charset=utf-8";
  if (path.endsWith(".js"))   return "application/javascript; charset=utf-8";
  if (path.endsWith(".json")) return "application/json; charset=utf-8";
  if (path.endsWith(".svg"))  return "image/svg+xml";
  if (path.endsWith(".png"))  return "image/png";
  if (path.endsWith(".jpg"))  return "image/jpeg";
  if (path.endsWith(".ico"))  return "image/x-icon";
  if (path.endsWith(".woff2")) return "font/woff2";
  return "application/octet-stream";
}

/* Wi-Fi ka signal strength (RSSI dBm) -> text. Sirf Serial print ke liye. */
const char *rssiQuality(int rssi) {
  if (rssi > -55) return "excellent";
  if (rssi > -67) return "good";
  if (rssi > -80) return "fair";
  return "weak";
}

/* ======================================================================
 *  STATIC FILE SERVING  (flash se gzip file seedha browser ko)
 *  ----------------------------------------------------------------------
 *  Browser "/js/ui.js" maange -> hum flash me "/js/ui.js.gz" dhoondhte hain,
 *  header "Content-Encoding: gzip" lagakar bhej dete hain.
 *  Browser khud decompress kar leta hai.
 * ====================================================================== */
bool serveStatic(String path) {
  if (path.endsWith("/")) path += "index.html";     // "/" -> "/index.html"

  String gzPath = path + ".gz";
  if (!fsReady || !LittleFS.exists(gzPath)) return false;

  File f = LittleFS.open(gzPath, "r");
  if (!f) return false;

  server.sendHeader("Content-Encoding", "gzip");
  server.sendHeader("Cache-Control", STATIC_CACHE_HEADER);
  server.setContentLength(f.size());                // size pehle bata do
  server.send(200, contentTypeFor(path), "");       // sirf headers jate hain
  server.client().write(f);                         // body = file ka stream
  f.close();
  return true;
}

/* Agar filesystem upload hi nahi hua to ye chhota page dikhega
 * (taaki "blank page" dekhkar confuse na ho). */
void sendFsMissingPage() {
  String h =
      "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'>"
      "<body style='font-family:system-ui;background:#0b1220;color:#e6edf7;padding:24px;line-height:1.6'>"
      "<h2>ESP32 chal raha hai &#10003;</h2>"
      "<p>Lekin website files flash me nahi mili.</p>"
      "<p><b>PlatformIO &rarr; Platform &rarr; Upload Filesystem Image</b> chalao, phir page refresh karo.</p>"
      "<p style='color:#8aa0bf'>Terminal: <code>pio run -t uploadfs</code></p>"
      "<p><a style='color:#6cf' href='/api/status'>/api/status</a> (API check)</p></body>";
  server.send(200, "text/html; charset=utf-8", h);
}

/* ======================================================================
 *  API HANDLERS
 * ====================================================================== */

/* GET /api/status  ->  JSON me live board info.
 * Website ka "LIVE" tab har ~1 second me ye call karta hai.
 * Naya field chahiye? Neeche "j +=" ki ek line add karo (aakhri se pehle comma ka dhyan rakho). */
void handleStatus() {
  String j;
  j.reserve(700);
  j += "{";

  /* ---- chip identity ---- */
  j += "\"chip\":\""      + String(ESP.getChipModel()) + "\",";
  j += "\"rev\":"         + String(ESP.getChipRevision()) + ",";
  j += "\"cores\":"       + String(ESP.getChipCores()) + ",";
  j += "\"cpuMHz\":"      + String(ESP.getCpuFreqMHz()) + ",";
  j += "\"sdk\":\""       + String(ESP.getSdkVersion()) + "\",";

  /* ---- memory ---- */
  j += "\"heapTotal\":"   + String(ESP.getHeapSize()) + ",";       // total internal RAM heap (bytes)
  j += "\"heapFree\":"    + String(ESP.getFreeHeap()) + ",";       // abhi free
  j += "\"heapMinFree\":" + String(ESP.getMinFreeHeap()) + ",";    // ab tak ka sabse kam free (low watermark)
  j += "\"psram\":"       + String(ESP.getPsramSize()) + ",";      // DevKit V1 par 0 (PSRAM nahi hota)

  /* ---- flash ---- */
  j += "\"flashSize\":"   + String(ESP.getFlashChipSize()) + ",";
  j += "\"flashMHz\":"    + String(ESP.getFlashChipSpeed() / 1000000) + ",";
  j += "\"sketchSize\":"  + String(ESP.getSketchSize()) + ",";
  j += "\"fsTotal\":"     + String(fsReady ? LittleFS.totalBytes() : 0) + ",";
  j += "\"fsUsed\":"      + String(fsReady ? LittleFS.usedBytes() : 0) + ",";

  /* ---- sensors / IO ---- */
  j += "\"tempC\":"       + String(temperatureRead(), 1) + ",";    // internal temp sensor (approx, +-5C; sirf demo ke liye)
  j += "\"adc\":"         + String(analogRead(ADC_PIN)) + ",";     // 0..4095 (12-bit)
  j += "\"boot\":"        + String(digitalRead(BOOT_PIN) == LOW ? 1 : 0) + ",";  // 1 = BOOT button dabaya hua
  j += "\"led\":"         + String(ledState ? 1 : 0) + ",";

  /* ---- network ---- */
  j += "\"mode\":\""      + String(apMode ? "AP" : "STA") + "\",";
  j += "\"ssid\":\""      + String(apMode ? AP_SSID : WiFi.SSID().c_str()) + "\",";
  j += "\"ip\":\""        + (apMode ? WiFi.softAPIP().toString() : WiFi.localIP().toString()) + "\",";
  j += "\"mac\":\""       + WiFi.macAddress() + "\",";
  j += "\"rssi\":"        + String(apMode ? 0 : WiFi.RSSI()) + ",";

  /* ---- time ---- */
  j += "\"uptimeS\":"     + String(millis() / 1000);

  j += "}";
  server.sendHeader("Cache-Control", "no-store");
  server.send(200, "application/json", j);
}

/* GET /api/led?state=1   (on)
 * GET /api/led?state=0   (off)
 * GET /api/led?state=toggle
 * Reply: {"led":0 ya 1}   -> website ka "LED" button isi ko use karta hai. */
void handleLed() {
  String s = server.arg("state");
  if (s == "1" || s == "on")  ledState = true;
  else if (s == "0" || s == "off") ledState = false;
  else if (s == "toggle")     ledState = !ledState;
  digitalWrite(LED_PIN, ledState ? HIGH : LOW);
  server.sendHeader("Cache-Control", "no-store");
  server.send(200, "application/json", String("{\"led\":") + (ledState ? 1 : 0) + "}");
}

/* ======================================================================
 *  ROUTES  (naya URL jodna ho to yahin)
 * ====================================================================== */
void setupRoutes() {
  server.on("/api/status", HTTP_GET, handleStatus);
  server.on("/api/led",    HTTP_GET, handleLed);

  /* Baaki har URL: pehle flash ki file dhoondo, nahi mili to 404. */
  server.onNotFound([]() {
    String uri = server.uri();
    if (!websiteFound && uri == "/") { sendFsMissingPage(); return; }
    if (!serveStatic(uri)) {
      server.send(404, "text/plain", "404 - file not found: " + uri);
    }
  });
}

/* ======================================================================
 *  WI-FI
 * ====================================================================== */

/* Fallback: ESP32 apna Wi-Fi (Access Point) banata hai.
 * Laptop ko "ESP32-3D-Lab" se jodo, browser me http://192.168.4.1 kholo. */
void startAccessPoint() {
  WiFi.disconnect(true);
  WiFi.mode(WIFI_AP);
  WiFi.softAP(AP_SSID, AP_PASS);
  apMode = true;
  Serial.println("\n[WiFi] Hotspot nahi mila -> apna AP shuru kiya");
  Serial.printf("[WiFi] AP name: %s   password: %s\n", AP_SSID, AP_PASS);
  Serial.printf("[WiFi] Browser me kholo:  http://%s\n", WiFi.softAPIP().toString().c_str());
}

/* Pehle phone hotspot / router se connect karne ki koshish. */
void startWifi() {
  WiFi.persistent(false);               // credentials flash me baar-baar mat likho
  WiFi.setHostname(HOSTNAME);           // NOTE: mode() se PEHLE hi likhna - core hostname mode() ke andar apply karta hai
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  Serial.printf("[WiFi] '%s' se connect ho raha hu", WIFI_SSID);
  uint32_t t0 = millis();
  bool blink = false;
  while (WiFi.status() != WL_CONNECTED && millis() - t0 < WIFI_CONNECT_TIMEOUT_MS) {
    delay(250);
    Serial.print(".");
    blink = !blink;
    digitalWrite(LED_PIN, blink);                     // connect hote waqt LED tez blink
  }
  digitalWrite(LED_PIN, LOW);

  if (WiFi.status() == WL_CONNECTED) {
    apMode = false;
    Serial.println(" CONNECTED");
    Serial.printf("[WiFi] RSSI: %d dBm (%s)\n", WiFi.RSSI(), rssiQuality(WiFi.RSSI()));
    Serial.println("\n==============================================");
    Serial.printf (" ESP32 IP ADDRESS :  http://%s\n", WiFi.localIP().toString().c_str());
    Serial.printf (" ya naam se       :  http://%s.local\n", HOSTNAME);
    Serial.println("==============================================\n");
  } else {
    Serial.println(" FAIL");
    startAccessPoint();
  }
}

/* ======================================================================
 *  SETUP
 * ====================================================================== */
void setup() {
  Serial.begin(SERIAL_BAUD);
  delay(300);
  Serial.println("\n\n=== ESP32 3D EXPLORER boot ===");

  /* ---- pins ---- */
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  pinMode(BOOT_PIN, INPUT_PULLUP);            // BOOT button (GPIO0) - dabane par LOW
  analogReadResolution(12);                   // 0..4095
  analogSetPinAttenuation(ADC_PIN, ADC_11db); // 0..~3.3 V ki range

  /* ---- filesystem ---- */
  fsReady = LittleFS.begin(false);            // false = format mat karo (upload kiya data na mite)
  if (!fsReady) {
    Serial.println("[FS] LittleFS mount fail -> pehli baar format kar raha hu");
    fsReady = LittleFS.begin(true);
  }
  websiteFound = fsReady && LittleFS.exists("/index.html.gz");
  Serial.printf("[FS] mounted=%d  website=%s  used=%u / %u bytes\n",
                fsReady, websiteFound ? "OK" : "NOT FOUND (Upload Filesystem Image chalao)",
                fsReady ? (unsigned)LittleFS.usedBytes() : 0,
                fsReady ? (unsigned)LittleFS.totalBytes() : 0);

  /* ---- network ---- */
  startWifi();

  if (MDNS.begin(HOSTNAME)) {
    MDNS.addService("http", "tcp", HTTP_PORT);
    Serial.printf("[mDNS] http://%s.local\n", HOSTNAME);
  }

  /* ---- web server ---- */
  setupRoutes();
  server.begin();
  Serial.println("[HTTP] server started");
}

/* ======================================================================
 *  LOOP
 * ====================================================================== */
void loop() {
  server.handleClient();                      // browser requests yahin handle hoti hain

  uint32_t now = millis();

  /* Wi-Fi watchdog: STA mode me connection toote to 10 s me reconnect try */
  if (!apMode && now - lastWifiCheck > 10000) {
    lastWifiCheck = now;
    if (WiFi.status() != WL_CONNECTED) {
      Serial.println("[WiFi] connection toot gaya -> reconnect");
      WiFi.reconnect();
    }
  }

  /* AP mode me LED dheere dheere blink = "main AP mode me hu" ka signal.
   * STA mode me LED ko website ka button control karta hai, isliye yahan nahi chhedte. */
  if (apMode && now - lastBlink > 1000) {
    lastBlink = now;
    ledState = !ledState;
    digitalWrite(LED_PIN, ledState);
  }

  delay(1);                                   // watchdog/idle task ko saans lene do
}
