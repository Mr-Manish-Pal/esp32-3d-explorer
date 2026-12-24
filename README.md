<div align="center">

# ESP32 3D Explorer

**An interactive 3D model of the ESP32 DevKit V1, served by the ESP32 itself.**

Explore every component, the pinout and the chip architecture in 3D, and watch the real board respond live.

![Platform](https://img.shields.io/badge/platform-ESP32-e7352c?style=for-the-badge)
![Framework](https://img.shields.io/badge/framework-Arduino-00979d?style=for-the-badge)
![Build](https://img.shields.io/badge/build-PlatformIO-f5822a?style=for-the-badge)

![three.js](https://img.shields.io/badge/3D-three.js%20r147-049ef4?style=flat-square)
![Offline](https://img.shields.io/badge/works-100%25%20offline-5fd38d?style=flat-square)
![Libraries](https://img.shields.io/badge/external%20libraries-0-e2b65c?style=flat-square)
![Size](https://img.shields.io/badge/website-~310%20KB%20gzip-6db4ff?style=flat-square)

![Board tab](docs/screenshots/board.png)

[Features](#features) · [Quick start](#quick-start) · [Architecture](#architecture) · [API](#api-reference) · [Customising](#customising) · [FAQ](#faq) · [Roadmap](#roadmap)

</div>

---

## Overview

ESP32 3D Explorer turns the ESP32 DevKit V1 into its own teaching aid. The board joins your phone's Wi-Fi hotspot, prints its IP address, and serves a complete 3D website from its flash memory. Open the address on a laptop or projector and you can take the board apart, click every part, study the pinout and look inside the chip.

It was built for **embedded systems and IoT workshops**, where one trainer needs to explain a board to a room of students.

**Why it is different**

- The website runs **on the ESP32**, not on a PC or a cloud server.
- It needs **no internet**. three.js and the fonts are bundled in flash.
- It needs **no extra libraries**, only what ships with the Arduino-ESP32 core.
- It is **live**: the 3D board mirrors the real BOOT button and LED.

## Features

| Area | What you get |
|---|---|
| **3D board** | ESP-WROOM-32, CP2102 USB bridge, AMS1117 regulator, buttons, LEDs, passives and all 30 header pins, modelled to scale in millimetres |
| **Parts** | Click for function, specs, how it works, a Hinglish explanation and a question to ask the class |
| **Interaction** | Drag parts off the board, double-click to return them, orbit, zoom and jump to preset views |
| **Layers** | A slider peels the board into PCB layers. The RF shield opens to show the chip, flash and crystal |
| **Pinout** | 6 sections, a safety colour bar on every pin, warnings for strapping and input-only pins, and a board-layout view |
| **Architecture** | A 3D floorplan of the SoC: radio, CPU cores, memory, buses, peripherals and security |
| **Live tab** | LED switch, BOOT button mirrored in 3D, heap, flash and filesystem use, RSSI, chip temperature and a GPIO34 voltage graph |
| **Guided tour** | 12 steps in the left panel that move the camera and switch tabs for you |
| **Presenter mode** | Hide panels, fullscreen and adjustable text size for projectors |
| **Flow animations** | Power, USB and Wi-Fi paths animated on the board |

### Screenshots

| Pinout | Architecture |
|---|---|
| ![Pinout tab](docs/screenshots/pinout.png) | ![Architecture tab](docs/screenshots/architecture.png) |

![Live tab](docs/screenshots/live.png)

*The Live tab screenshot uses a simulated `/api/status` response, so its numbers are not from a real board.*

### Pinout sections

| Section | Pins | What it covers |
|---|---|---|
| Beginner-safe | 14 | Free GPIOs with no boot, flash or USB role |
| Power and reset | 5 | 3V3, VIN (5V), GND and EN |
| Analog | 15 | ADC1, ADC2 and DAC |
| Touch sensing | 9 | Capacitive touch pins |
| Communication | 14 | I²C, SPI and UART buses |
| Special behaviour | 16 | Strapping, input-only and RTC pins |

A pin can appear in more than one section. Each pin also carries a safety colour: green is safe, orange needs care, blue is input-only, red should be avoided, grey is power.

## Quick start

### Requirements

- ESP32 DevKit V1 (30-pin, ESP-WROOM-32) and a USB data cable
- [VS Code](https://code.visualstudio.com/) with the [PlatformIO](https://platformio.org/) extension
- A **2.4 GHz** Wi-Fi network or phone hotspot (the ESP32 does not support 5 GHz)
- A browser with WebGL: Chrome, Edge or Firefox

### Steps

1. **Clone** the repository and open the folder in VS Code.

   ```bash
   git clone https://github.com/Mr-Manish-Pal/esp32-3d-explorer.git
   cd esp32-3d-explorer
   ```

2. **Configure Wi-Fi** in `include/config.h`.

   ```c
   #define WIFI_SSID "YourHotspotName"
   #define WIFI_PASS "YourPassword"
   ```

   On Android, set the hotspot band to 2.4 GHz. On iPhone, turn on **Maximize Compatibility**.

3. **Connect** the ESP32 over USB.

4. **Upload both parts**, in this order:

   | Step | PlatformIO task | Terminal |
   |---|---|---|
   | 1. Firmware | General → Upload | `pio run -t upload` |
   | 2. Website | Platform → Upload Filesystem Image | `pio run -t uploadfs` |

5. **Read the address** in the Serial Monitor (115200 baud):

   ```
   ESP32 IP ADDRESS :  http://192.168.x.x
   ya naam se       :  http://esp32lab.local
   ```

6. **Open it.** Connect your laptop to the same hotspot and visit that address.

> [!TIP]
> After the first upload, edits in `web/` need only **Upload Filesystem Image**. Edits in `src/main.cpp` or `include/config.h` need only **Upload**.

### Fallback access point

If the ESP32 cannot join the hotspot within 15 seconds, it creates its own network.

| Setting | Value |
|---|---|
| Network | `ESP32-3D-Lab` |
| Password | `12345678` |
| Address | `http://192.168.4.1` |

## Using it in a workshop

| Task | How |
|---|---|
| Clean projector view | View menu → Hide panels and Fullscreen (`H`, `F`) |
| Bigger text | View menu → A+ (`+`) |
| Guided tour | **Start tour** (`T`) |
| Open the layers | Layers slider in the dock (`E`) |
| Open the RF shield | **Open shield** in the dock (`S`) |
| Move parts | Turn on **Drag**, top right of the 3D view (`D`) |
| Camera angle | View bar: Overview, Top, USB end, Antenna end, Bottom |
| Reset everything | **Reset** button (`R`) |

**All shortcuts:** `1` `2` `3` `4` tabs · `E` layers · `S` shield · `L` labels · `D` drag · `R` reset · `T` tour · `H` panels · `F` fullscreen · `+` `-` text size · `?` help

> [!NOTE]
> Open the page from **one browser tab**. The ESP32 `WebServer` serves one client at a time, so many laptops loading it together will be slow.

## Architecture

```mermaid
flowchart LR
    subgraph PC["Laptop / projector"]
        B["Browser<br/>three.js + UI"]
    end
    subgraph ESP["ESP32 DevKit V1"]
        S["WebServer"]
        FS[("LittleFS<br/>gzip website")]
        API["/api/status<br/>/api/led"]
        HW["GPIO · ADC · LED · BOOT"]
        S --> FS
        S --> API
        API --> HW
    end
    H(("Phone hotspot"))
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

**Design notes**

- `serveStatic` serves `<file>.gz` with `Content-Encoding: gzip`, so the browser unzips and the ESP32 never does.
- The 3D board is **procedural**. It is built from code in millimetres, with no model file to download.
- The Live tab polls `/api/status` about once per second. If the API is unreachable, it falls back to a clearly labelled demo mode.
- Versions are pinned: `espressif32@6.9.0`, three.js r147.

### Project structure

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
│  ├─ js/data.js         All content: parts, pins, SoC blocks and tour
│  ├─ js/board3d.js      The 3D board, camera and interaction
│  ├─ js/ui.js           Tabs, panels, tour and Live tab
│  └─ vendor/            three.js r147 and IBM Plex fonts, bundled offline
└─ data/                 Generated gzip files (do not edit by hand)
```

## API reference

Both endpoints use `GET` and respond with JSON and `Cache-Control: no-store`.

### `GET /api/status`

Returns the live state of the board.

```json
{
  "chip": "ESP32-D0WD-V3",
  "rev": 301,
  "cores": 2,
  "cpuMHz": 240,
  "sdk": "v4.4.7",
  "heapTotal": 347000,
  "heapFree": 225000,
  "heapMinFree": 200000,
  "psram": 0,
  "flashSize": 4194304,
  "flashMHz": 40,
  "sketchSize": 880000,
  "fsTotal": 1376000,
  "fsUsed": 200000,
  "tempC": 46.7,
  "adc": 675,
  "boot": 0,
  "led": 0,
  "mode": "STA",
  "ssid": "YourHotspotName",
  "ip": "192.168.43.120",
  "mac": "24:6F:28:AA:BB:CC",
  "rssi": -58,
  "uptimeS": 444
}
```

*Values above are illustrative.*

| Field | Meaning |
|---|---|
| `heapFree`, `heapMinFree` | Free heap now, and the lowest free heap since boot (bytes) |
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

## Customising

| To change | Edit |
|---|---|
| Wi-Fi, LED pin, ADC pin, hostname, port | `include/config.h` |
| Text for any part, pin, SoC block or tour step | `web/js/data.js` |
| Which pin belongs to which section | `web/js/data.js`, `D.pinSections` |
| Pin safety labels and colours | `web/js/data.js`, `D.usage` |
| Shape, colour or position of a 3D part | `web/js/board3d.js` |
| New tab, button or shortcut | `web/js/ui.js` and `web/index.html` |
| Icons | `ICONS` list in `web/js/ui.js`, used as `<i data-ic="name"></i>` |
| Colours and fonts | CSS variables at the top of `web/css/style.css` |
| New API endpoint, for example a relay | `setupRoutes()` in `src/main.cpp`, plus a handler |
| A new Live reading | One line in `handleStatus()`, then `Live.apply()` in `ui.js` |

The code is commented throughout, with Hinglish comments in the C++ and JavaScript.

### Tech stack

| Layer | Technology |
|---|---|
| Firmware | C++ on Arduino-ESP32 (core 2.0.x), `espressif32@6.9.0` |
| Server | `WebServer`, `LittleFS`, `ESPmDNS` |
| 3D | three.js r147 (OrbitControls, RoomEnvironment) |
| UI | Plain HTML, CSS and JavaScript, no framework or build step |
| Fonts | IBM Plex Sans and Mono, self-hosted |

## Troubleshooting

<details>
<summary><b>The browser says the ESP32 is running but the website files are missing</b></summary>

Run **Upload Filesystem Image**. The firmware and the website are uploaded separately.
</details>

<details>
<summary><b>Upload stops at <code>Connecting........</code></b></summary>

Hold the **BOOT** button until the upload starts. If it still fails, try a different USB data cable (some cables only charge) or add a 10 µF capacitor between EN and GND.
</details>

<details>
<summary><b>The Serial Monitor is empty or shows garbage</b></summary>

Set the baud rate to 115200 and press the EN (reset) button.
</details>

<details>
<summary><b>The ESP32 cannot join the hotspot</b></summary>

Check the name and password, and make sure the hotspot is 2.4 GHz. Keep the phone close to the board. After 15 seconds the board starts its own network, `ESP32-3D-Lab`.
</details>

<details>
<summary><b><code>esp32lab.local</code> does not open</b></summary>

Use the IP address instead. mDNS is not available on some Android and older Windows systems.
</details>

<details>
<summary><b>The 3D board is blank</b></summary>

The browser needs WebGL. Check `chrome://gpu` and turn on hardware acceleration.
</details>

<details>
<summary><b>The page looks old after an update</b></summary>

Hard refresh with `Ctrl+F5`. While developing, set `STATIC_CACHE_HEADER` to `"no-cache"` in `config.h`.
</details>

## FAQ

**Does it need internet?**
No. Everything is served from the ESP32's flash.

**Can many students open it at once?**
It works, but the ESP32 serves one client at a time, so loading is slow with many. Present from one screen, or let students open it one after another. After the first load, the browser caches the files.

**Why does the Live tab say "demo"?**
You opened the files from a PC or another server. Real readings only come from the ESP32.

**Does it work on other ESP32 boards?**
The website will, but the 3D model matches the DevKit V1. Pin numbers, LED pin and ADC pin may need changes in `config.h`.

**Can I add my own parts or text?**
Yes. Text lives in `web/js/data.js`, and the 3D parts in `web/js/board3d.js`.

## Accuracy notes

- The board is drawn by code, not loaded from a 3D file. Part shapes, positions and pin order follow the real DevKit V1, but the **copper trace routing is illustrative**. Clone boards can differ, for example by using a CH340 instead of a CP2102.
- The architecture tab is a schematic floorplan. It shows what the chip contains, not the real silicon layout.
- Specs follow the ESP32 datasheet: dual-core Xtensa LX6 at up to 240 MHz, 520 KB SRAM, 448 KB ROM, 4 MB flash, Wi-Fi 802.11 b/g/n, Bluetooth v4.2 BR/EDR and BLE.
- The internal temperature sensor is approximate and meant for demos only.
- ADC2 pins stop working while Wi-Fi is on, so the Live tab reads GPIO34 (ADC1).
- GPIO 34, 35, 36 and 39 are input-only. GPIO 6 to 11 connect to the flash chip and must not be used.

## Roadmap

- [ ] Quiz mode for classroom questions
- [ ] Relay and sensor demo pages on the Live tab
- [ ] More boards, such as ESP32-S3 and ESP32-C3
- [ ] Hindi interface option
- [ ] Downloadable pinout cheat sheet

Ideas and requests are welcome. Open an issue.

## Contributing

1. Fork the repository.
2. Create a branch: `git checkout -b feature/your-idea`
3. Make your change. For website changes, open `web/index.html` through a local server and check the browser console for errors.
4. Commit and push, then open a pull request that explains what changed and why.

When you report a bug, include your browser, the Serial Monitor output and a screenshot.

## Credits and licences

- [three.js](https://threejs.org/) r147 (MIT licence), including OrbitControls and RoomEnvironment
- [IBM Plex](https://github.com/IBM/plex) Sans and Mono (SIL Open Font License 1.1). The licence text is in `web/vendor/fonts/`.
- Built with [PlatformIO](https://platformio.org/) and the [Arduino-ESP32](https://github.com/espressif/arduino-esp32) core

---

<div align="center">

Made by [Manish](https://github.com/Mr-Manish-Pal) for embedded systems and IoT workshops.

If this helped your class, consider giving the repository a star.

</div>