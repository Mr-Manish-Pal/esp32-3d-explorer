#pragma once
/* ======================================================================
 *  config.h  -  ALL settings you may want to change live here.
 *  (main.cpp does not need to be touched for normal use)
 * ====================================================================== */

/* ----------------------------------------------------------------------
 *  1) WI-FI  (STA mode = ESP32 joins your phone hotspot / router)
 *  ----------------------------------------------------------------------
 *  - ESP32 supports ONLY 2.4 GHz Wi-Fi. Phone hotspot must be 2.4 GHz
 *    (iPhone: switch ON "Maximize Compatibility").
 *  - Your laptop/projector PC must be on the SAME hotspot/network.
 * ---------------------------------------------------------------------- */
#define WIFI_SSID              "YOUR_HOTSPOT_NAME"
#define WIFI_PASS              "YOUR_HOTSPOT_PASSWORD"
#define WIFI_CONNECT_TIMEOUT_MS 15000   // give up after 15 s and start own AP

/* ----------------------------------------------------------------------
 *  2) FALLBACK ACCESS POINT  (used when the hotspot is not found)
 *  ----------------------------------------------------------------------
 *  ESP32 creates its OWN Wi-Fi. Connect the laptop to it and open
 *  http://192.168.4.1   -> best "plan B" for a workshop hall.
 * ---------------------------------------------------------------------- */
#define AP_SSID                "ESP32-3D-Lab"
#define AP_PASS                "12345678"   // minimum 8 characters

/* ----------------------------------------------------------------------
 *  3) NAMES / PORTS
 * ---------------------------------------------------------------------- */
#define HOSTNAME               "esp32lab"   // also http://esp32lab.local (mDNS, works on Windows 10/11, macOS, iOS)
#define HTTP_PORT              80
#define STATIC_CACHE_HEADER    "public, max-age=300"  // browser cache for website files (use "no-cache" while developing)

/* ----------------------------------------------------------------------
 *  4) PINS used by the LIVE tab of the website
 *  ----------------------------------------------------------------------
 *  LED_PIN  : on-board blue LED of DevKit V1 is on GPIO2
 *  BOOT_PIN : BOOT button is on GPIO0 (reads LOW when pressed)
 *  ADC_PIN  : analog demo input. GPIO34 = ADC1 channel 6 (input-only pin).
 *             Connect a potentiometer middle pin here to see it move live.
 *             Do NOT use an ADC2 pin: ADC2 stops working while Wi-Fi is on.
 * ---------------------------------------------------------------------- */
#define LED_PIN                2
#define BOOT_PIN               0
#define ADC_PIN                34

/* ----------------------------------------------------------------------
 *  5) SERIAL
 * ---------------------------------------------------------------------- */
#define SERIAL_BAUD            115200
