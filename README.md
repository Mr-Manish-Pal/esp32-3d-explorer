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