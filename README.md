# ESP32 3D Explorer  (ESP32 DevKit V1, PlatformIO, VS Code)

ESP32 khud web server banta hai aur ek **poora 3D ESP32 DevKit V1 board** dikhata hai:
har chhota component, layers, RF shield ke andar ka chip, SoC ka architecture,
drag-and-drop, guided tour aur ek **Live tab** jo asli ESP32 se baat karta hai.
Website offline chalti hai (internet nahi chahiye). three.js aur fonts (IBM Plex) bhi ESP32 ke flash me hi hain.

**Is version (v2) me kya naya hai:** saaf, premium look. Upar 4 tab (Board / Pinout / Architecture / Live),
neeche ek chhota **dock** (layers, shield, labels, flow), pins **6 alag sections** me, aur tour ab
**left panel** me chalta hai taaki 3D board par kuch na dhake.

---

## 1. Folder structure

```
esp32-3d-explorer/
├─ platformio.ini        <- board + upload settings
├─ extra_script.py       <- web/ ko gzip karke data/ me daalta hai (automatic)
├─ include/
│  └─ config.h           <- *** Wi-Fi naam/password YAHAN badlo ***
├─ src/
│  └─ main.cpp           <- ESP32 web server (poora commented)
├─ web/                  <- website ka source  (EDIT YAHAN KARO)
│  ├─ index.html
│  ├─ css/style.css
│  ├─ js/data.js         <- saari text info: parts, pins, SoC, tour  (sabse easy badalna)
│  ├─ js/board3d.js      <- 3D board banane ka code (three.js)
│  ├─ js/ui.js           <- tabs, panels, tour, Live tab
│  └─ vendor/            <- three.js (offline copy, r147)
│     └─ fonts/          <- IBM Plex Sans + Mono (woff2, offline, OFL licence saath me)
└─ data/                 <- AUTO-GENERATED gzip files (haath se mat badlo)
```

**Libraries:** koi external library nahi (`lib_deps` khali hai). `WiFi`, `WebServer`,
`LittleFS`, `ESPmDNS`: sab Arduino-ESP32 core ke andar aate hain, PlatformIO khud download kar lega.

---

## 2. Upload kaise karna hai (VS Code + PlatformIO)

1. VS Code me **File → Open Folder →** `esp32-3d-explorer` (PlatformIO extension installed ho).
2. `include/config.h` kholo aur apna **phone hotspot** likho:
   ```c
   #define WIFI_SSID "TumharaHotspotNaam"
   #define WIFI_PASS "TumharaPassword"
   ```
   * ESP32 sirf **2.4 GHz** Wi-Fi chalata hai. Android hotspot me band "2.4 GHz" rakho;
     iPhone me **Maximize Compatibility** ON karo.
   * Laptop/projector PC ko **usi hotspot** se connect karo.
3. ESP32 ko USB se lagao.
4. **Dono upload zaroori hain (order me):**
   1. PlatformIO sidebar → **PROJECT TASKS → esp32doit-devkit-v1 → General → Upload**
      (ye `main.cpp` firmware flash karta hai)
   2. PlatformIO sidebar → **Platform → Upload Filesystem Image**
      (ye website files flash karta hai)

   Terminal se: `pio run -t upload` phir `pio run -t uploadfs`
5. **Serial Monitor** kholo (PlatformIO → Monitor, 115200). Ye dikhega:
   ```
   ==============================================
    ESP32 IP ADDRESS :  http://192.168.x.x
    ya naam se       :  http://esp32lab.local
   ==============================================
   ```
6. Laptop ke browser (Chrome / Edge) me wo **IP kholo** — 3D website khul jayegi.

> Website me kuch badla (`web/` folder)? Sirf **Upload Filesystem Image** dobara chalao.
> C++ me kuch badla (`main.cpp`, `config.h`)? Sirf **Upload** dobara chalao.

### Plan B — hotspot na mile to
Agar ESP32 15 second me hotspot se connect nahi hua, wo **apna Wi-Fi** bana leta hai:

* Wi-Fi name: `ESP32-3D-Lab`   password: `12345678`
* Laptop ko isse connect karo → browser me `http://192.168.4.1`
* (Is mode me onboard blue LED 1 second ke gap se blink karti hai.)

---

## 3. Workshop me use kaise karein

| Kaam | Kaise |
|---|---|
| Clean projector view | top bar ka **View** menu → *Hide panels* + *Fullscreen*  (ya keys `H` aur `F`) |
| Text bada karo | View menu ke **A− / A+**  (ya `+` / `-`) |
| Guided tour (12 steps) | **Start tour** (ya `T`). Tour left panel me chalta hai; `←` `→` se aage-peeche, `Esc` se band |
| Camera angle | 3D ke upar-left me **view bar**: Overview, Top, USB end, Antenna end, Bottom |
| Layers kholna | dock ka **Layers** slider ya `E`; kisi layer par click |
| RF shield kholna | dock ka **Open shield** ya `S` (ya shield par click). Andar chip, flash, crystal |
| Part drag karna | 3D ke upar-right me **Drag** ON rakho, part pakdo aur kheencho (Shift = upar uthao) |
| Part wapas rakhna | us par **double-click**; sab ek saath **Reset** ya `R` |
| Part ka detail | click karo. Right panel ke tabs: **About**, **Specs**, **How it works**, **Teach** |
| Power / USB / Wi-Fi ka flow | dock ke **Flow** buttons |
| Pin chhaantna | **Pinout** tab (`2`), neeche padho |
| Chip ke andar | **Architecture** tab (`3`) me kisi block par click |
| Live ESP32 | **Live** tab (`4`): LED switch, BOOT button dabao to 3D me dikhega, heap, RSSI, temp, ADC |

### Pinout tab (pins ka structure)
Left panel me upar do option: **By function** aur **By position**.

* **By function** me pins 6 sections me hain (ek time par ek section khulta hai, 3D board par uske pins chamakte hain
  aur right panel me us section ki puri explanation aati hai):
  1. **Beginner-safe**: jo pins bina soche use kar sakte ho
  2. **Power and reset**: 3V3, 5V (VIN), GND, EN
  3. **Analog**: ADC1, ADC2, DAC
  4. **Touch sensing**: 9 capacitive touch pins
  5. **Communication**: I²C, SPI, UART
  6. **Special behaviour**: strapping, input-only, RTC pins
* **By position** me board jaisa hi left / right pin layout (15 + 15) dikhta hai.
* Har pin ke tile par **rang ki patti** safety batati hai: hara = safe, narangi = dhyan se (boot pin), neela = sirf input,
  laal = avoid (USB serial se shared), grey = power. Pin par click karo to right panel me uska poora page khulta hai
  (kaam, capabilities, aur "Heads up" warning agar koi ho, jaise GPIO12 boot ke time).

Keyboard shortcuts: `1` `2` `3` `4` tabs, `E` layers, `S` shield, `L` labels, `D` drag, `R` reset,
`T` tour, `H` panels, `F` fullscreen, `+` `-` text size, `?` help.

Tips:
* **Ek hi browser tab** se kholo. ESP32 ka `WebServer` ek time par ek hi client handle karta hai —
  10 laptops ek saath khologe to slow hoga.
* Page pehli baar ~310 KB download karta hai (gzip, fonts mila kar). Baad me browser cache se tez khulta hai.
* Live tab ke liye **GPIO34** par potentiometer ka beech wala pin lagao to ADC gauge hilega.
* Agar website ko PC par file se / kisi aur server se kholo to Live tab apne aap **DEMO mode**
  (nakli data, banner ke saath) me chala jata hai — asli data sirf ESP32 se aata hai.

---

## 4. Kuch badalna ho to (easy guide)

| Kya badalna hai | Kahan |
|---|---|
| Hotspot naam / password, LED / ADC pin, hostname, port | `include/config.h` |
| Kisi part / pin / SoC block ka text, specs, Hinglish analogy, tour steps | `web/js/data.js` |
| 3D part ka size, rang, position | `web/js/board3d.js` (sections numbered 1–9, har part ka function alag) |
| Pins ke sections (kaun pin kis section me, section ka text) | `web/js/data.js` → `D.pinSections` (har section me `rows`, `match`, `info`). Rang / safety ka naam: `D.usage` |
| Naya tab, button, panel, shortcut | `web/js/ui.js` + `web/index.html` |
| Colours / fonts / layout | `web/css/style.css` (sabse upar CSS variables: gold `--gold`, background `--ink` / `--bench` ...) |
| Icons | `web/js/ui.js` → `ICONS` list; HTML me `<i data-ic="naam"></i>` |
| Naya API (jaise relay ON/OFF) | `main.cpp` → `setupRoutes()` + ek handler function |
| Live tab me naya reading | `main.cpp` → `handleStatus()` me ek line + `ui.js` → `Live.apply()` |

Har file ke upar aur har section ke andar comments me likha hai ki kya kahan hai.

---

## 5. Agar kuch na chale (troubleshooting)

| Problem | Hal |
|---|---|
| Browser me "ESP32 chal raha hai ✓ … website files flash me nahi mili" | **Upload Filesystem Image** chalao (step 4.2) |
| Upload me `Connecting........_____` | **BOOT** dabaye rakho; "Connecting" dikhte hi chhod do. Phir bhi na ho to EN ke saath 10 µF capacitor (EN ↔ GND) lagao ya doosri USB cable (data wali) try karo |
| Serial monitor khali / kachra | baud **115200** rakho; EN (reset) button dabao |
| Hotspot se connect nahi hota | SSID/password check karo, hotspot **2.4 GHz** karo, phone ko ESP ke paas rakho — 15 s baad Plan B (AP) apne aap chalega |
| `esp32lab.local` nahi khulta | IP se kholo (Android/purane Windows par mDNS nahi hota) |
| 3D board dikhta hi nahi | browser me WebGL chahiye (Chrome / Edge / Firefox). `chrome://gpu` me check karo; hardware acceleration ON karo |
| Page purana dikh raha hai (v1 ke baad v2 flash kiya) | `Ctrl+F5`. Development ke time `STATIC_CACHE_HEADER` ko `"no-cache"` kar do (config.h) |
| Flash full / `fs` error | `data/` ~310 KB hai, partition ~1.4 MB — kuch aur badi file (image/video) daalne par hi bharega |

---

## 6. Ye jaanna zaroori hai (sach-sach)

* 3D board **procedural** hai (code se bana, koi 3D model file nahi). Part ki shape, jagah aur pin
  order asli DevKit V1 jaisa rakha gaya hai, lekin **copper traces ka routing illustrative** hai
  (asli PCB ke exact traces nahi). Alag-alag clone boards me parts ka layout / naam thoda alag ho sakta hai
  (jaise USB bridge CP2102 ya CH340).
* Specs (240 MHz dual-core Xtensa LX6, 520 KB SRAM, 448 KB ROM, 4 MB flash, 34 GPIO, Wi-Fi b/g/n,
  BT v4.2 BR/EDR + BLE) ESP32 datasheet ke hisaab se hain.
* Internal temperature sensor approx hota hai (±5 °C) — sirf demo ke liye.
* ADC2 pins Wi-Fi on hone par kaam nahi karte — isliye demo ADC GPIO34 (ADC1) par hai.
* GPIO 34, 35, 36, 39 **input-only** hain; GPIO 6–11 flash se jude hain — kabhi use mat karo.
