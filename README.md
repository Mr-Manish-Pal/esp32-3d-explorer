<div align="center">

<img src="pics/banner.svg" alt="ESP32 3D Explorer" width="100%">

<br>

![Platform](https://img.shields.io/badge/ESP32-DevKit%20V1-e7352c?style=for-the-badge&logo=espressif&logoColor=white)
![Framework](https://img.shields.io/badge/Arduino-Framework-00979d?style=for-the-badge&logo=arduino&logoColor=white)
![PlatformIO](https://img.shields.io/badge/PlatformIO-Build-f5822a?style=for-the-badge&logo=platformio&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-r147-049ef4?style=for-the-badge&logo=threedotjs&logoColor=white)

![Offline](https://img.shields.io/badge/works-100%25%20offline-5fd38d?style=flat-square)
![Libraries](https://img.shields.io/badge/external%20libraries-0-e2b65c?style=flat-square)
![Size](https://img.shields.io/badge/website-~310%20KB%20gzip-6db4ff?style=flat-square)
![Parts](https://img.shields.io/badge/parts%20explained-29-c58bf2?style=flat-square)
![Pins](https://img.shields.io/badge/pins%20documented-30-ef6b6b?style=flat-square)

**[Quick start](#-quick-start)** &nbsp;•&nbsp; **[Features](#-features)** &nbsp;•&nbsp; **[Screenshots](#-screenshots)** &nbsp;•&nbsp; **[Architecture](#-architecture)** &nbsp;•&nbsp; **[API](#-api-reference)** &nbsp;•&nbsp; **[FAQ](#-faq)**

</div>

<br>

## 🚀 Overview

Flash it, join your phone's hotspot, open the IP address the board prints, and a **complete 3D website of the ESP32 runs on the ESP32 itself**.

Take the board apart layer by layer. Click any component and learn what it does. Study the pinout, look inside the chip, and watch the real board respond live. It is built for **embedded systems and IoT workshops**, where one trainer needs to explain a board to a whole room on a projector.

<table>
<tr>
<td align="center" width="25%"><h3>📡</h3><b>Hosted on the ESP32</b><br><sub>No PC server, no cloud</sub></td>
<td align="center" width="25%"><h3>🔌</h3><b>100% offline</b><br><sub>three.js and fonts live in flash</sub></td>
<td align="center" width="25%"><h3>📦</h3><b>Zero libraries</b><br><sub>Only the Arduino-ESP32 core</sub></td>
<td align="center" width="25%"><h3>⚡</h3><b>Live hardware</b><br><sub>The 3D board mirrors the real one</sub></td>
</tr>
</table>

<div align="center">

![Board tab](pics/board.png)

</div>

### 📊 At a glance

| 4 tabs | 29 parts explained | 30 pins documented | 6 pin sections | 12-step tour | 0 libraries |
|:---:|:---:|:---:|:---:|:---:|:---:|
| Board, Pinout, Architecture, Live | Each with specs and examples | With safety colours | Beginner to special | Guided | Core only |

## ✨ Features

<table>
<tr>
<td width="33%" valign="top">

### 🧩 Realistic 3D board
Every part of the DevKit V1 is modelled to scale: ESP-WROOM-32 module, CP2102 bridge, AMS1117 regulator, buttons, LEDs, passives and all 30 header pins.

</td>
<td width="33%" valign="top">

### 🖱️ Click, drag, inspect
Click any part for its function, specs, how it works, a Hinglish explanation and a question for the class. Drag parts off the board and double-click to put them back.

</td>
<td width="33%" valign="top">

### 🧅 Layers and shield
Peel the board into its PCB layers. Open the RF shield to see the chip, flash and crystal inside.

</td>
</tr>
<tr>
<td valign="top">

### 📍 Pinout in 6 sections
Beginner-safe, Power, Analog, Touch, Communication and Special pins. A colour bar on every pin shows how safe it is, with warnings for strapping pins.

</td>
<td valign="top">

### 🧠 Chip architecture
A 3D floorplan of the SoC: radio, CPU cores, memory, buses, peripherals and security blocks.

</td>
<td valign="top">

### 📶 Live tab
Toggle the LED, see the BOOT button press in 3D, and read heap, flash use, Wi-Fi signal, temperature and a GPIO34 voltage graph.

</td>
</tr>
<tr>
<td valign="top">

### 🎓 Guided tour
Twelve steps move the camera and switch tabs for you. The tour lives in the side panel, so it never covers the 3D view.

</td>
<td valign="top">

### 📽️ Presenter mode
Hide the panels, go fullscreen and scale the text for a projector, all from one menu.

</td>
<td valign="top">

### 🌊 Flow animations
See power, USB and Wi-Fi paths animate across the board.

</td>
</tr>
</table>

## 🖼️ Screenshots

<div align="center">

### Explore every part
![Board tab](pics/board.png)
<sub>Click any component to see what it does, its specs and a Hinglish explanation.</sub>

<br>

### Look inside the RF shield
![Guided tour inside the RF shield](pics/shield.png)
<sub>The guided tour opens the shield to reveal the ESP32 chip, 4 MB flash and 40 MHz crystal.</sub>

<br>

### Pinout in clear sections
![Pinout sections](pics/pinout.png)
<sub>Six sections, with the pins of the open section lit up on the 3D board.</sub>

<br>

### Warnings where they matter
![Pin warning](pics/pin-warning.png)
<sub>Strapping pins such as GPIO12 explain exactly what can go wrong at boot.</sub>

<br>

### See inside the chip
![Architecture tab](pics/architecture.png)
<sub>A 3D floorplan of the SoC: radio, CPU cores, memory, buses and peripherals.</sub>

<br>

### Talk to the real board
![Live tab](pics/live.png)
<sub>The Live tab screenshot uses a simulated <code>/api/status</code> response, so its numbers are not from a real board.</sub>

</div>

### Pinout at a glance

| Section | Pins | Covers |
|---|:---:|---|
| 🟢 Beginner-safe | 14 | Free GPIOs with no boot, flash or USB role |
| 🔴 Power and reset | 5 | 3V3, VIN (5V), GND, EN |
| 🟠 Analog | 15 | ADC1, ADC2, DAC |
| 🟣 Touch sensing | 9 | Capacitive touch pins |
| 🔵 Communication | 14 | I²C, SPI, UART |
| 🟡 Special behaviour | 16 | Strapping, input-only, RTC pins |

Each pin also has a safety bar: **green** safe, **orange** use with care, **blue** input only, **red** avoid, **grey** power. A pin can appear in more than one section.

## ⚡ Quick start

**You need:** an ESP32 DevKit V1 and a USB data cable, [VS Code](https://code.visualstudio.com/) with [PlatformIO](https://platformio.org/), a **2.4 GHz** hotspot (the ESP32 has no 5 GHz), and a WebGL browser (Chrome, Edge or Firefox).

### 1 &nbsp; Clone

```bash
git clone https://github.com/Mr-Manish-Pal/esp32-3d-explorer.git
cd esp32-3d-explorer
```

### 2 &nbsp; Set your Wi-Fi

Edit `include/config.h`:

```c
#define WIFI_SSID "YourHotspotName"
#define WIFI_PASS "YourPassword"
```

> [!TIP]
> Android: set the hotspot band to 2.4 GHz. iPhone: turn on **Maximize Compatibility**.

### 3 &nbsp; Upload both parts

Connect the ESP32, then run these **in order**:

| Step | PlatformIO task | Terminal |
|:---:|---|---|
| **1. Firmware** | General → Upload | `pio run -t upload` |
| **2. Website** | Platform → Upload Filesystem Image | `pio run -t uploadfs` |

### 4 &nbsp; Open it

Open the Serial Monitor (115200 baud). The board prints its address:

```
==============================================
 ESP32 IP ADDRESS :  http://192.168.x.x
 ya naam se       :  http://esp32lab.local
==============================================
```

Connect your laptop to the **same hotspot** and open that address.

> [!IMPORTANT]
> Both uploads are needed. After the first time, edits in `web/` need only **Upload Filesystem Image**, and edits in `src/main.cpp` or `config.h` need only **Upload**.

<details>
<summary><b>🛟 No hotspot? Use the built-in access point</b></summary>

<br>

If the ESP32 cannot join your Wi-Fi within 15 seconds, it creates its own network.

| Setting | Value |
|---|---|
| Network | `ESP32-3D-Lab` |
| Password | `12345678` |
| Address | `http://192.168.4.1` |

</details>

## 🎓 Using it in a workshop

| I want to | Do this | Key |
|---|---|:---:|
| Clean projector view | View menu → Hide panels, Fullscreen | `H` `F` |
| Bigger text | View menu → A+ | `+` |
| Run the guided tour | **Start tour** | `T` |
| Open the layers | Layers slider in the dock | `E` |
| Open the RF shield | **Open shield** in the dock | `S` |
| Move parts | Turn on **Drag** (top right of the 3D view) | `D` |
| Change the camera | View bar: Overview, Top, USB end, Antenna end, Bottom | |
| Reset everything | **Reset** button | `R` |

Tabs: `1` Board, `2` Pinout, `3` Architecture, `4` Live. Also `L` labels and `?` help.

> [!NOTE]
> Open the page from **one browser tab**. The ESP32 `WebServer` serves one client at a time, so many laptops loading together will be slow.

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph PC["💻 Laptop / projector"]
        B["Browser<br/>three.js + UI"]
    end
    subgraph ESP["🔷 ESP32 DevKit V1"]
        S["WebServer"]
        FS[("LittleFS<br/>gzip website")]
        API["/api/status<br/>/api/led"]
        HW["GPIO · ADC · LED · BOOT"]
        S --> FS
        S --> API
        API --> HW
    end
    H(("📱 Phone hotspot"))
    B <-->|HTTP| H
    H <-->|Wi-Fi 2.4 GHz| S
```

**Build pipeline**

```mermaid
flowchart LR
    W["web/<br/>HTML · CSS · JS · fonts"] -->|extra_script.py<br/>gzip| D["data/*.gz"]
    D -->|Upload Filesystem Image| L[("LittleFS<br/>on ESP32")]
    M["src/main.cpp"] -->|Upload| F[("Firmware")]
```

- `serveStatic` sends `<file>.gz` with `Content-Encoding: gzip`, so the browser unzips and the ESP32 never has to.
- The 3D board is **procedural**: built from code in millimetres, with no model file to download.
- The Live tab polls `/api/status` about once per second and falls back to a clearly labelled demo mode if the API is unreachable.
- Versions are pinned: `espressif32@6.9.0` and three.js r147.

<details>
<summary><b>📁 Project structure</b></summary>

<br>

```
esp32-3d-explorer/
├─ platformio.ini        Board and upload settings
├─ extra_script.py       Gzips web/ into data/ before the filesystem upload
├─ include/
│  └─ config.h           Wi-Fi, LED and ADC pins, hostname, cache header
├─ src/
│  └─ main.cpp           Web server, API and Wi-Fi handling
├─ web/                  Website source (edit here)
│  ├─ index.html
│  ├─ css/style.css      Design tokens, layout and components
│  ├─ js/data.js         All content: parts, pins, SoC blocks, tour
│  ├─ js/board3d.js      The 3D board, camera and interaction
│  ├─ js/ui.js           Tabs, panels, tour and Live tab
│  └─ vendor/            three.js r147 and IBM Plex fonts, offline
├─ pics/                 README images
└─ data/                 Generated gzip files (do not edit by hand)
```

</details>

<details>
<summary><b>🧰 Tech stack</b></summary>

<br>

| Layer | Technology |
|---|---|
| Firmware | C++ on Arduino-ESP32 (core 2.0.x), `espressif32@6.9.0` |
| Server | `WebServer`, `LittleFS`, `ESPmDNS` |
| 3D | three.js r147 (OrbitControls, RoomEnvironment) |
| UI | Plain HTML, CSS and JavaScript, no framework and no build step |
| Fonts | IBM Plex Sans and Mono, self-hosted |

</details>

## 🔌 API reference

Both endpoints use `GET`, return JSON and send `Cache-Control: no-store`.

### `GET /api/status`

```json
{
  "chip": "ESP32-D0WD-V3", "rev": 301, "cores": 2, "cpuMHz": 240,
  "sdk": "v4.4.7",
  "heapTotal": 347000, "heapFree": 225000, "heapMinFree": 200000, "psram": 0,
  "flashSize": 4194304, "flashMHz": 40, "sketchSize": 880000,
  "fsTotal": 1376000, "fsUsed": 200000,
  "tempC": 46.7, "adc": 675, "boot": 0, "led": 0,
  "mode": "STA", "ssid": "YourHotspotName", "ip": "192.168.43.120",
  "mac": "24:6F:28:AA:BB:CC", "rssi": -58, "uptimeS": 444
}
```

<sub>Values are illustrative.</sub>

| Field | Meaning |
|---|---|
| `heapFree`, `heapMinFree` | Free heap now, and the lowest since boot (bytes) |
| `adc` | 12-bit reading of the ADC pin, 0 to 4095 (GPIO34 by default) |
| `boot` | `1` while the BOOT button is pressed |
| `led` | `1` when the onboard LED is on |
| `mode` | `STA` when joined to your Wi-Fi, `AP` in fallback mode |
| `rssi` | Wi-Fi signal in dBm (`0` in `AP` mode) |
| `tempC` | Internal temperature sensor, approximate (about ±5 °C) |

### `GET /api/led`

| Query | Effect |
|---|---|
| `?state=1` or `?state=on` | LED on |
| `?state=0` or `?state=off` | LED off |
| `?state=toggle` | Flip the LED |

Response: `{"led":1}`

```bash
curl "http://esp32lab.local/api/led?state=toggle"
```

## 🛠️ Customising

| To change | Edit |
|---|---|
| Wi-Fi, LED pin, ADC pin, hostname, port | `include/config.h` |
| Text for any part, pin, SoC block or tour step | `web/js/data.js` |
| Which pin belongs to which section | `web/js/data.js` → `D.pinSections` |
| Pin safety labels and colours | `web/js/data.js` → `D.usage` |
| Shape, colour or position of a 3D part | `web/js/board3d.js` |
| New tab, button or shortcut | `web/js/ui.js` and `web/index.html` |
| Icons | `ICONS` in `web/js/ui.js`, used as `<i data-ic="name"></i>` |
| Colours and fonts | CSS variables at the top of `web/css/style.css` |
| New API endpoint, for example a relay | `setupRoutes()` in `src/main.cpp` |
| New Live reading | One line in `handleStatus()`, then `Live.apply()` in `ui.js` |

The code is commented throughout, with Hinglish comments in the C++ and JavaScript to make changes easy.

## 🩺 Troubleshooting

<details>
<summary><b>Browser says the ESP32 is running but the website files are missing</b></summary>

<br>

Run **Upload Filesystem Image**. The firmware and the website are uploaded separately.

</details>

<details>
<summary><b>Upload stops at <code>Connecting........</code></b></summary>

<br>

Hold the **BOOT** button until the upload starts. If it still fails, try another USB data cable (some cables only charge) or add a 10 µF capacitor between EN and GND.

</details>

<details>
<summary><b>Serial Monitor is empty or shows garbage</b></summary>

<br>

Set the baud rate to 115200 and press the EN (reset) button.

</details>

<details>
<summary><b>The ESP32 cannot join the hotspot</b></summary>

<br>

Check the name and password, and make sure the hotspot is 2.4 GHz. Keep the phone close to the board. After 15 seconds the board starts its own network, `ESP32-3D-Lab`.

</details>

<details>
<summary><b><code>esp32lab.local</code> does not open</b></summary>

<br>

Use the IP address instead. mDNS is not available on some Android and older Windows systems.

</details>

<details>
<summary><b>The 3D board is blank</b></summary>

<br>

The browser needs WebGL. Check `chrome://gpu` and turn on hardware acceleration.

</details>

<details>
<summary><b>The page looks old after an update</b></summary>

<br>

Hard refresh with `Ctrl+F5`. While developing, set `STATIC_CACHE_HEADER` to `"no-cache"` in `config.h`.

</details>

## ❓ FAQ

<details>
<summary><b>Does it need internet?</b></summary>

<br>

No. Everything is served from the ESP32's flash.

</details>

<details>
<summary><b>Can many students open it at once?</b></summary>

<br>

It works, but the ESP32 serves one client at a time, so loading is slow with many. Present from one screen, or let students open it one after another. After the first load the browser caches the files.

</details>

<details>
<summary><b>Why does the Live tab say "demo"?</b></summary>

<br>

You opened the files from a PC or another server. Real readings only come from the ESP32.

</details>

<details>
<summary><b>Does it work on other ESP32 boards?</b></summary>

<br>

The website will, but the 3D model matches the DevKit V1. Other boards may need different pin numbers in `config.h`.

</details>

## 🎯 Accuracy notes

- The board is drawn by code, not loaded from a 3D file. Part shapes, positions and pin order follow the real DevKit V1, but the **copper trace routing is illustrative**. Clone boards can differ, for example with a CH340 instead of a CP2102.
- The architecture tab is a schematic floorplan. It shows what the chip contains, not the real silicon layout.
- Specs follow the ESP32 datasheet: dual-core Xtensa LX6 up to 240 MHz, 520 KB SRAM, 448 KB ROM, 4 MB flash, Wi-Fi 802.11 b/g/n, Bluetooth v4.2 BR/EDR and BLE.
- The internal temperature sensor is approximate and for demos only.
- ADC2 pins stop working while Wi-Fi is on, so the Live tab reads GPIO34 (ADC1).
- GPIO 34, 35, 36 and 39 are input-only. GPIO 6 to 11 connect to the flash chip and must not be used.

## 🗺️ Roadmap

- [ ] Quiz mode for classroom questions
- [ ] Relay and sensor demo pages on the Live tab
- [ ] More boards, such as ESP32-S3 and ESP32-C3
- [ ] Hindi interface option
- [ ] Downloadable pinout cheat sheet

## 🤝 Contributing

1. Fork the repository.
2. Create a branch: `git checkout -b feature/your-idea`
3. Make your change and check the browser console for errors.
4. Commit, push and open a pull request that explains what changed and why.

Found a bug? Open an issue with your browser, the Serial Monitor output and a screenshot.

## 🙏 Credits

- [three.js](https://threejs.org/) r147 (MIT), including OrbitControls and RoomEnvironment
- [IBM Plex](https://github.com/IBM/plex) Sans and Mono (SIL Open Font License 1.1). The licence text is in `web/vendor/fonts/`.
- [PlatformIO](https://platformio.org/) and the [Arduino-ESP32](https://github.com/espressif/arduino-esp32) core

<br>

<div align="center">

**Made with ❤️ by [Manish](https://github.com/Mr-Manish-Pal) for embedded systems and IoT workshops.**

⭐ If this helped your class, give the repository a star.

</div>