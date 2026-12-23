/* ======================================================================
 *  data.js  -  ESP32 DevKit V1 ki saari INFORMATION yahin hai
 *  ----------------------------------------------------------------------
 *  Is file me sirf TEXT / DATA hai. 3D ka code board3d.js me hai.
 *  Workshop ke hisaab se kuch badalna ho to yahin badlo:
 *
 *    ESPDATA.parts   -> har component ka naam, specs, "how it works", Hinglish analogy
 *    ESPDATA.pins    -> 30 header pins (GPIO function, ADC, touch, warnings)
 *    ESPDATA.soc     -> ESP32 chip ke andar ke blocks (SoC Architecture tab)
 *    ESPDATA.tour    -> Guided tour ke steps
 *
 *  Har part ke fields:
 *    name     : title
 *    cat      : category (panel me chhota label)
 *    summary  : 1-2 line short intro
 *    hi       : Hinglish me "aise samjho" analogy
 *    specs    : [ ["Label","Value"], ... ]   (table)
 *    how      : [ "point 1", "point 2" ... ] (How it works - bullets)
 *    links    : [ "partId", ... ]            ("Connected to" chips)
 *    ask      : "Class se poochho" question
 *    tip      : practical workshop tip / common mistake
 *
 *  NOTE: Values datasheet / common DevKit V1 (DOIT, 30-pin) ke hisaab se hain.
 *  Clone boards me kuch parts alag ho sakte hain (CP2102 <-> CH340, LED colour,
 *  resistor values). Jahan fark ho sakta hai wahan "typically / clones" likha hai.
 * ====================================================================== */
(function () {
  'use strict';

  var D = (window.ESPDATA = {});

  /* ---------------------------------------------------------------
   *  BOARD  - general facts
   * --------------------------------------------------------------- */
  D.board = {
    name: 'ESP32 DevKit V1',
    sub: 'DOIT 30-pin · ESP32-WROOM-32',
    dims: '≈ 51.5 × 28.3 mm (clones vary ±1 mm)'
  };

  /* ---------------------------------------------------------------
   *  LAYERS  - explode view ke 7 layers (bottom -> top)
   * --------------------------------------------------------------- */
  D.layers = [
    { key: 'bottom', name: 'Bottom copper + mask' },
    { key: 'core',   name: 'FR-4 core' },
    { key: 'copper', name: 'Top copper (traces)' },
    { key: 'mask',   name: 'Solder mask + silkscreen' },
    { key: 'smd',    name: 'SMD components' },
    { key: 'module', name: 'ESP-WROOM-32 module' },
    { key: 'header', name: 'Pin headers' }
  ];

  /* ---------------------------------------------------------------
   *  PARTS
   * --------------------------------------------------------------- */
  var P = (D.parts = {});

  /* ======= LAYERS (PCB sandwich) ======= */
  P.l_bottom = {
    name: 'Bottom copper + solder mask', cat: 'PCB layer 1 of 7',
    summary: 'Underside of the board: mostly a copper ground pour under a protective solder-mask coat. Header pin tails poke through and are soldered here.',
    hi: 'Board ka neeche wala hissa — zyada tar copper ki "GND zameen" jisse saare signals ko wapas jaane ka raasta milta hai.',
    specs: [['Copper thickness', '≈ 35 µm (1 oz) typical'], ['Typical stack', '2-layer board (top + bottom copper); clones vary'], ['Main job', 'Ground return path, shielding, heat spreading'], ['Connections', 'Vias (plated holes) link it to the top layer']],
    how: [
      'Every signal needs a return path. A solid ground plane under the traces keeps loops small and noise low — very important for 2.4 GHz Wi-Fi.',
      'Plated through-holes (vias) stitch top and bottom ground together.',
      'Solder joints of the 2×15 header pins are on this side.'
    ],
    links: ['l_core', 'l_copper'],
    ask: 'Why is a big ground pour useful for a radio board?',
    tip: 'Do not put the antenna end of the board on a metal table — it detunes the antenna.'
  };

  P.l_core = {
    name: 'FR-4 core (substrate)', cat: 'PCB layer 2 of 7',
    summary: 'The rigid glass-fibre + epoxy sheet that everything is built on. It is the insulator between top and bottom copper.',
    hi: 'FR-4 = shishe ke dhaage + epoxy ki plate. Ye bijli ko rokti hai, isliye upar-neeche ke tanke (copper) aapas me touch nahi karte.',
    specs: [['Material', 'FR-4 (Flame Retardant grade 4)'], ['Board thickness', '≈ 1.6 mm (overall)'], ['Dielectric constant εr', '≈ 4.2 – 4.5'], ['Holes', '30 plated holes for header pins (+ vias)']],
    how: [
      'FR-4 is the standard PCB base: cheap, strong, fire-retardant.',
      'Its dielectric constant decides how fast signals travel and how wide RF traces must be for 50 Ω.',
      'Holes in it are drilled then copper-plated so a pin can connect top ↔ bottom.'
    ],
    links: ['l_bottom', 'l_copper'],
    ask: 'What does the "FR" in FR-4 stand for?',
    tip: 'Bending the board a lot cracks solder joints and traces — carry it in an antistatic bag, not in a pocket.'
  };

  P.l_copper = {
    name: 'Top copper layer (traces + pads)', cat: 'PCB layer 3 of 7',
    summary: 'The "wires" of the board. Copper traces connect every header pin to the ESP32 module, the USB bridge and the regulator. Shown here as an illustrative routing.',
    hi: 'Ye board ke "taar" hain — chhoti-chhoti copper ki patriyan jo pin se chip tak signal le jaati hain.',
    specs: [['Copper', '≈ 35 µm (1 oz)'], ['Signal trace width', '≈ 0.2 – 0.3 mm'], ['Power trace width', '≈ 0.5 – 1.0 mm (more current → wider)'], ['Pad finish', 'ENIG (gold) on most boards; HASL on cheap clones'], ['Pad pitch (module)', '1.27 mm castellated pads']],
    how: [
      'Trace width sets current capacity: power rails (5 V, 3.3 V, GND) are thick, signals are thin.',
      'Pads are bare copper (gold-plated) openings in the solder mask where parts are soldered.',
      'Trace routing shown here is illustrative — the real layout differs between clone makers.'
    ],
    links: ['l_mask', 'l_core'],
    ask: 'Why are the power traces thicker than the GPIO traces?',
    tip: 'Never short 3V3 to GND with a probe tip — the thin traces and the AMS1117 get hot very fast.'
  };

  P.l_mask = {
    name: 'Solder mask + silkscreen', cat: 'PCB layer 4 of 7',
    summary: 'The black lacquer coat with white printed labels. It protects copper and stops solder bridges; openings expose only the pads.',
    hi: 'Ye board ka "rang-roghan" hai. Isme sirf pads ke jagah kati hui (opening) hoti hai, baaki jagah solder chipakta hi nahi.',
    specs: [['Mask colour', 'Black on this board (green is the common default)'], ['Silkscreen', 'White epoxy ink: pin names, EN / BOOT, logo'], ['Mask openings', 'At every pad and test point'], ['Thickness', '≈ 20 – 30 µm']],
    how: [
      'Solder only sticks to bare copper, so the mask guides solder to the pads and prevents bridges between close pads.',
      'It also protects copper from oxidation and moisture.',
      'Silkscreen is not electrical — it is only text for humans (pin names like D23, TX0, VIN).'
    ],
    links: ['l_copper', 'l_smd'],
    ask: 'Why do the labels on the board use names like "D23" while the datasheet says "GPIO23"?',
    tip: 'Silkscreen labels can differ between clone boards. Always cross-check with the pinout in the Pinout tab.'
  };

  /* ======= SMD parts ======= */
  P.usb = {
    name: 'Micro-USB connector', cat: 'Power & programming',
    summary: 'The only cable you need: it brings 5 V power in and carries data for uploading code and the serial monitor.',
    hi: 'USB = ghar ka main gate. Bijli (5 V) aur data dono isi darwaze se andar aate hain.',
    specs: [['Type', 'Micro-USB Type-B receptacle'], ['Pins', 'VBUS (5 V), D−, D+, ID, GND'], ['Default current', '≈ 500 mA from a PC USB 2.0 port'], ['Data speed', 'USB 2.0 full-speed (12 Mbit/s) via the CP2102'], ['Shell', 'Soldered to GND with through-hole tabs']],
    how: [
      'VBUS (5 V) goes to the AMS1117 regulator and to the VIN pin.',
      'D+ / D− go to the CP2102 USB-to-UART bridge — NOT to the ESP32. The ESP32 has no USB hardware.',
      'Mechanical tabs are the weak spot: bending the cable sideways can rip the connector off the board.'
    ],
    links: ['cp2102', 'ams1117', 'p_VIN'],
    ask: 'The PC does not detect the board. Which two things do you check first?',
    tip: 'Most "board not detected" problems = charge-only USB cable (no data wires). Try another cable first.'
  };

  P.cp2102 = {
    name: 'CP2102 USB-to-UART bridge', cat: 'Power & programming',
    summary: 'Translates USB packets from your PC into simple serial (UART) signals the ESP32 understands, and back.',
    hi: 'CP2102 = anuvadak (translator). PC "USB" bolta hai, ESP32 "UART" samajhta hai; ye dono ke beech translate karta hai.',
    specs: [['Maker / part', 'Silicon Labs CP2102 (some clones use CH340C / CH340G)'], ['Package', 'QFN-28, 5 × 5 mm'], ['USB', 'USB 2.0 full-speed device'], ['UART speed', '300 baud up to 1 Mbaud'], ['Logic level', '3.3 V UART (matches ESP32)'], ['Wired to', 'ESP32 UART0: GPIO1 (TX0) and GPIO3 (RX0)'], ['Extra', 'DTR / RTS lines used for auto-reset']],
    how: [
      'When the PC sends your compiled firmware, the CP2102 converts the USB stream into UART bytes on GPIO3 (ESP32 RX0).',
      '`Serial.println()` output leaves the ESP32 on GPIO1 (TX0) → CP2102 → USB → PC serial monitor.',
      'Its DTR and RTS outputs drive two transistors that toggle EN and GPIO0, so uploads need no button presses.',
      'Windows needs the "CP210x VCP" driver; Linux and macOS usually have it built in. CH340 clones need the CH340 driver.'
    ],
    links: ['usb', 'q_dtr', 'p_1', 'p_3'],
    ask: 'Why does the ESP32 need a separate USB chip? Which ESP32 variants have USB built in?',
    tip: 'Pins GPIO1 and GPIO3 are shared with this chip. Wiring a sensor to TX0/RX0 can break uploads.'
  };

  P.ams1117 = {
    name: 'AMS1117-3.3 voltage regulator', cat: 'Power & programming',
    summary: 'Turns the 5 V from USB into a steady 3.3 V that the ESP32 and its flash memory need.',
    hi: 'AMS1117 = bijli ka "pressure reducer". 5 V ka tez pani 3.3 V ke halke flow me badalta hai; bachi energy garmi ban kar nikal jaati hai.',
    specs: [['Type', 'LDO (low-dropout) linear regulator'], ['Output', '3.3 V ±1 %'], ['Input range', '≈ 4.75 V up to 15 V max'], ['Max current', '≈ 800 mA – 1 A (limited by heat)'], ['Dropout', '≈ 1.1 V at 800 mA'], ['Package', 'SOT-223 (the metal tab is the output pin)'], ['Quiescent current', '≈ 5 mA (bad for battery / deep-sleep)']],
    how: [
      'A linear regulator wastes the voltage difference as heat: P = (Vin − Vout) × I. Example: (5 − 3.3) V × 0.2 A = 0.34 W.',
      'Feeding 12 V into VIN makes it waste (12 − 3.3) × 0.2 ≈ 1.7 W — it will get very hot. Prefer 5 V.',
      'Wi-Fi transmit bursts pull 300 – 500 mA for microseconds; the capacitors on each side supply these spikes.',
      'Its own ≈ 5 mA idle current is why this board cannot reach the ESP32\'s 10 µA deep-sleep figure.'
    ],
    links: ['c_in', 'c_out', 'usb', 'p_3V3', 'p_VIN'],
    ask: 'If you connect a 9 V battery to VIN and the ESP32 draws 200 mA, how much power becomes heat?',
    tip: 'Random resets while Wi-Fi is active usually mean weak 3.3 V (bad cable, weak USB port, missing capacitor). The brown-out detector trips near ≈ 2.4 V.'
  };

  P.c_in = {
    name: 'Input capacitor (≈ 10 µF)', cat: 'Passive · Power',
    summary: 'A small energy tank on the 5 V side of the regulator that smooths ripples and supplies sudden current bursts.',
    hi: 'Capacitor = chhoti paani ki tanki. Achanak zyada current chahiye to tanki se mil jaata hai, supply hilti nahi.',
    specs: [['Typical value', '≈ 10 µF (clones vary)'], ['Type', 'Tantalum or ceramic'], ['Placed at', 'AMS1117 input (VIN)']],
    how: ['Stabilises the regulator input against cable resistance and USB noise.', 'Tantalum capacitors are polarised: the stripe marks the + side.'],
    links: ['ams1117', 'c_out'],
    ask: 'What happens if a polarised capacitor is fitted backwards?',
    tip: 'Never apply reverse polarity to VIN — there is no protection diode on many clones.'
  };

  P.c_out = {
    name: 'Output capacitor (≈ 22 µF)', cat: 'Passive · Power',
    summary: 'Keeps the 3.3 V rail steady. The AMS1117 actually needs this capacitor to stay stable.',
    hi: 'Ye 3.3 V line ki tanki hai. Isi ke bina AMS1117 kaampne (oscillate) lag sakta hai.',
    specs: [['Typical value', '≈ 22 µF tantalum (clones vary)'], ['Placed at', 'AMS1117 output (3V3 rail)'], ['Why tantalum', 'The AMS1117 datasheet expects a minimum ESR for stability']],
    how: ['Supplies the ESP32\'s Wi-Fi transmit current spikes.', 'Too small or very-low-ESR ceramic-only designs can make the AMS1117 oscillate.'],
    links: ['ams1117', 'p_3V3'],
    ask: 'Why is a big capacitor close to the regulator better than one far away?',
    tip: 'If you add a big load on 3V3 (servo, LED strip), add your own capacitor near that load.'
  };

  P.led_pwr = {
    name: 'Power LED (red)', cat: 'Indicator',
    summary: 'Lights whenever the board has power. It is not controllable from code.',
    hi: 'Laal LED = "bijli aa rahi hai" ka signal. Code se band/chalu nahi hoti.',
    specs: [['Colour', 'Red (typical)'], ['Fed from', 'Usually the 3.3 V rail through a series resistor; some clones use 5 V'], ['Series resistor', '≈ 1 kΩ → ≈ 1 – 2 mA'], ['Control', 'None (always on)']],
    how: ['Current through an LED = (Vsupply − Vf) / R. With 3.3 V, Vf ≈ 2 V and 1 kΩ this is ≈ 1.3 mA.', 'It keeps burning even in deep-sleep, wasting a little battery.'],
    links: ['ams1117', 'r_led'],
    ask: 'The LED is off but your multimeter reads 5 V on VIN. What could be wrong?',
    tip: 'For battery projects, desolder (or cut) this LED and its resistor.'
  };

  P.led_user = {
    name: 'User LED (blue, GPIO2)', cat: 'Indicator · GPIO',
    summary: 'The built-in LED you control with code: digitalWrite(2, HIGH) turns it on. It is the hardware "Hello World".',
    hi: 'Neeli LED GPIO2 se judi hai. HIGH = jalegi, LOW = bujhegi. Hardware ka "Hello World".',
    specs: [['Connected to', 'GPIO2 (also called D2, LED_BUILTIN)'], ['Active level', 'HIGH = ON'], ['Strapping pin', 'GPIO2 must be LOW or floating at boot'], ['Series resistor', '≈ 470 Ω – 1 kΩ']],
    how: ['In this project the web page\'s LED button sends /api/led?state=… and the firmware drives GPIO2.', 'The 3D LED on this page lights up when the real LED is ON (Live tab).'],
    links: ['p_2', 'r_led'],
    ask: 'Which pin would you pick for an external LED so it does not disturb boot?',
    tip: 'Because GPIO2 is a strapping pin, a strong pull-up on it can stop uploads.'
  };

  P.btn_en = {
    name: 'EN (reset) button', cat: 'Control',
    summary: 'Pulls the chip-enable (EN) pin to ground. Pressing it resets the ESP32 and restarts your program from the beginning.',
    hi: 'EN = restart button. Dabao to program shuru se chalta hai (computer ka restart jaisa).',
    specs: [['Pin', 'EN (CHIP_PU) — a dedicated pin, not a GPIO'], ['Idle level', 'HIGH (pulled up by ≈ 10 kΩ)'], ['Pressed', 'LOW → chip held in reset'], ['Also driven by', 'RTS transistor (auto-reset during upload)']],
    how: ['Releasing EN starts the ROM bootloader, which samples the strapping pins.', 'The switch only shorts EN to GND; no software can read it.'],
    links: ['p_EN', 'q_rts', 'r_en'],
    ask: 'What is the difference between pressing EN and unplugging USB?',
    tip: 'Press EN once after upload if your program seems stuck.'
  };

  P.btn_boot = {
    name: 'BOOT button (GPIO0)', cat: 'Control · GPIO',
    summary: 'If GPIO0 is LOW at reset the ESP32 enters download mode. After boot it is a normal input — a free user button.',
    hi: 'BOOT = chip ko bolta hai "naya program lene ke liye taiyaar ho jao". Boot ke baad ye ek normal button ki tarah bhi use ho sakta hai.',
    specs: [['Pin', 'GPIO0 (strapping pin, not broken out on the 30-pin header)'], ['Idle level', 'HIGH (internal pull-up)'], ['Pressed', 'LOW'], ['At reset', 'LOW → serial download mode · HIGH → run from flash']],
    how: ['esptool pulls GPIO0 LOW through DTR and pulses EN with RTS — the same as holding BOOT while tapping EN.', 'This page\'s Live tab reads GPIO0 and shows the 3D button pressing down when you push the real one.'],
    links: ['p_EN', 'q_dtr', 'esp32'],
    ask: 'Upload says "Connecting……". What two-button sequence fixes it?',
    tip: 'If uploads fail: hold BOOT, tap EN, release EN, keep BOOT until "Writing…" appears. A 10 µF capacitor from EN to GND often fixes auto-reset on clones.'
  };

  P.q_dtr = {
    name: 'Auto-reset transistor (DTR → GPIO0)', cat: 'Power & programming',
    summary: 'One of two NPN transistors that let the PC reset the ESP32 and select download mode automatically.',
    hi: 'Ye chhota switch PC ko "BOOT button" khud dabane deta hai — isliye upload me haath se button nahi dabana padta.',
    specs: [['Part', 'S8050 / SS8050 or similar NPN (SOT-23)'], ['Driven by', 'CP2102 DTR / RTS through base resistors'], ['Switches', 'GPIO0 (boot mode) and EN (reset)']],
    how: ['esptool sets GPIO0 LOW, pulses EN LOW then HIGH, then releases GPIO0.', 'At that reset the ROM bootloader sees GPIO0 = LOW and waits for firmware over UART.', 'Cross-coupling of the two transistors prevents both lines being pulled at the same time during normal serial use.'],
    links: ['cp2102', 'btn_boot', 'btn_en'],
    ask: 'Why do we need two transistors instead of connecting DTR directly to GPIO0?',
    tip: 'Serial monitors that toggle DTR/RTS when opened can reset the board — in some apps disable "DTR/RTS" if the ESP32 restarts when you open the monitor.'
  };

  P.q_rts = {
    name: 'Auto-reset transistor (RTS → EN)', cat: 'Power & programming',
    summary: 'The second NPN transistor of the auto-programming circuit. It pulls EN low to reset the chip on command.',
    hi: 'Doosra switch EN (reset) ko PC ke kehne par dabata hai.',
    specs: [['Part', 'S8050 / SS8050 or similar NPN (SOT-23)'], ['Driven by', 'RTS via base resistor'], ['Switches', 'EN line']],
    how: ['Pair with the DTR transistor — see that part for the full sequence.'],
    links: ['q_dtr', 'btn_en', 'cp2102'],
    ask: 'Draw the timing: which line moves first, EN or GPIO0?',
    tip: 'See the BOOT button tip for the manual fallback.'
  };

  P.r_en = {
    name: 'EN pull-up resistor (≈ 10 kΩ)', cat: 'Passive · Reset',
    summary: 'Keeps EN HIGH so the chip runs normally; only the button or RTS transistor can pull it LOW.',
    hi: 'Pull-up = line ko "default HIGH" rakhne wali halki si rassi.',
    specs: [['Typical value', '10 kΩ'], ['Connects', 'EN ↔ 3V3'], ['Forms with C', 'RC delay τ = R × C ≈ 10 kΩ × 1 µF = 10 ms']],
    how: ['Without a pull-up the EN pin would float and the chip would reset randomly.'],
    links: ['c_en', 'btn_en'],
    ask: 'What is a floating input and why is it dangerous?',
    tip: 'Never remove this resistor — the board will reset at random.'
  };

  P.c_en = {
    name: 'EN delay capacitor (≈ 1 µF)', cat: 'Passive · Reset',
    summary: 'Slows the rise of EN after power-up so the chip starts only once 3.3 V is stable.',
    hi: 'Ye EN ko thoda der se HIGH hone deta hai — bijli poori tarah aa jaye, tab hi chip shuru hota hai.',
    specs: [['Typical value', '≈ 1 µF (varies; Espressif suggests ≥ 0.1 µF)'], ['Connects', 'EN ↔ GND'], ['Time constant', '≈ 10 ms with the 10 kΩ pull-up']],
    how: ['Ensures the power-up sequence: 3.3 V first, then EN.', 'Also debounces the EN button.'],
    links: ['r_en', 'btn_en'],
    ask: 'What happens if EN rises before 3.3 V is stable?',
    tip: 'Increasing this to 10 µF is the famous fix for boards that fail auto-reset during upload.'
  };

  P.r_led = {
    name: 'LED series resistors', cat: 'Passive',
    summary: 'Limit the current through the power LED and the user LED so they do not burn out.',
    hi: 'LED ke saath resistor lagana zaroori hai, warna LED jal jaati hai.',
    specs: [['Typical value', '≈ 470 Ω – 1 kΩ'], ['Formula', 'R = (Vsupply − Vf) / I']],
    how: ['A bare LED has almost no resistance once it conducts, so the resistor decides the current.'],
    links: ['led_pwr', 'led_user'],
    ask: 'Compute R for a red LED (Vf = 2 V) at 5 mA from 3.3 V.',
    tip: 'Always put a resistor (≥ 220 Ω) in series with every external LED on a GPIO.'
  };

  P.r_base = {
    name: 'Transistor base resistors', cat: 'Passive',
    summary: 'Small resistors that limit the current from the CP2102\'s DTR and RTS lines into the transistor bases.',
    hi: 'Transistor ke base me jaane wali current ko control karte hain.',
    specs: [['Typical value', '≈ 10 kΩ']],
    how: ['A BJT conducts when a small base current flows; this resistor limits it.'],
    links: ['q_dtr', 'q_rts'],
    ask: 'Why is a base resistor needed for a BJT?',
    tip: 'These are tiny — be careful with a soldering iron nearby.'
  };

  P.c_dec = {
    name: 'Decoupling (bypass) capacitors', cat: 'Passive · Power',
    summary: 'Tiny capacitors (≈ 0.1 µF – 10 µF) placed right next to chip power pins to absorb fast current spikes and noise.',
    hi: 'Har chip ke paas ek chhoti si tanki — jab chip achanak current khinchta hai, tanki turant de deti hai.',
    specs: [['Typical values', '0.1 µF + 1 – 10 µF per IC'], ['Type', 'Ceramic 0402 / 0603'], ['Rule', 'As close as possible to the power pin']],
    how: ['At 240 MHz the ESP32 switches millions of transistors per clock; each edge needs current instantly.', 'Long traces add inductance, so the tank must be right next to the pin.'],
    links: ['esp32', 'cp2102'],
    ask: 'Why do we use several different values (0.1 µF and 10 µF) in parallel?',
    tip: 'When designing a custom PCB, place decoupling caps before routing anything else.'
  };

  /* ======= MODULE ======= */
  P.modpcb = {
    name: 'ESP-WROOM-32 module PCB', cat: 'RF module',
    summary: 'A tiny pre-certified circuit board that carries the ESP32 chip, flash, crystal and antenna. The DevKit simply solders this module onto a bigger carrier board.',
    hi: 'ESP-WROOM-32 = ek ready-made "mini board" jisme chip, flash aur antenna pehle se laga hai. Hum ise bade board par lagate hain taaki pins aur USB mil jaye.',
    specs: [['Module size', '18.0 × 25.5 × 3.1 mm'], ['Pads', '38 castellated edge pads (pitch 1.27 mm): 14 + 14 on the long sides, 10 on the end'], ['Certifications', 'Pre-certified RF module (FCC / CE etc.)'], ['Supply', '≈ 2.7 – 3.6 V'], ['Temperature', '−40 … +85 °C'], ['Contains', 'ESP32 SoC, 4 MB flash, 40 MHz crystal, matching network, PCB antenna, metal shield']],
    how: ['Using a certified module lets product makers skip most of the costly RF approval work.', 'Only the module is soldered to the DevKit through its edge pads; GPIO6 – 11 inside are wired to the flash and are not usable.'],
    links: ['shield', 'esp32', 'antenna', 'flash'],
    ask: 'Why do companies buy a module instead of designing around the bare chip?',
    tip: 'The warm shield during Wi-Fi is normal (≈ 40 – 60 °C).'
  };

  P.shield = {
    name: 'Metal RF shield can', cat: 'RF module',
    summary: 'A thin stamped-metal lid that covers the ESP32, flash and crystal.',
    hi: 'Ye chandi jaisa dhakkan chip ko radio noise se bachata hai aur chip ki garmi bhi phailata hai.',
    specs: [['Material', 'Tin-plated steel / nickel-silver sheet'], ['Soldered to', 'Module ground'], ['Marking', 'Part name and regulatory marks (laser / ink)']],
    how: ['Stops the chip\'s fast digital noise from leaking out and outside RF noise from getting in.', 'Spreads heat from the chip.', 'Use the "Open shield" button to lift it and see what is underneath.'],
    links: ['esp32', 'flash', 'xtal'],
    ask: 'Is a metal lid over the antenna a good idea? Why not?',
    tip: 'Never cut or remove the shield on a working board — it is also part of the RF design.'
  };

  P.antenna = {
    name: 'On-board PCB antenna (2.4 GHz)', cat: 'RF module',
    summary: 'A meandering copper trace printed on the module that radiates and receives Wi-Fi and Bluetooth signals.',
    hi: 'Ye copper ki tedhi-medhi line hi antenna hai. Koi alag taar nahi — PCB ki patri se hi signal hawa me jata hai.',
    specs: [['Type', 'Printed meander (inverted-F style) PCB antenna'], ['Band', '2.400 – 2.4835 GHz ISM'], ['Impedance', '50 Ω via matching network'], ['Keep-out', 'No copper, metal, battery or wires over/near this area'], ['Shared by', 'Wi-Fi and Bluetooth (time-shared)']],
    how: ['The RF transmitter drives a 2.4 GHz current into the trace; the trace\'s length ≈ ¼ wavelength (≈ 31 mm in free space, shorter on PCB).', 'The matching network next to the chip converts the chip impedance to 50 Ω for the antenna.', 'Any metal near the antenna changes its tuning and reduces range.'],
    links: ['rfmatch', 'esp32'],
    ask: 'How could you improve range without changing the code? (Hint: orientation, enclosure, external antenna variants.)',
    tip: 'Mount the board so the antenna end sticks out of the enclosure or is surrounded by plastic only.'
  };

  P.esp32 = {
    name: 'ESP32-D0WD SoC (the brain)', cat: 'RF module · SoC',
    summary: 'A dual-core 32-bit microcontroller with Wi-Fi and Bluetooth radios, memory, GPIO and many peripherals — all in one 48-pin QFN chip.',
    hi: 'ESP32 chip = dimaag + radio ek hi dibbe me. Do CPU core, Wi-Fi, Bluetooth, aur bahut saare sensors/interfaces.',
    specs: [['CPU', '2 × Xtensa LX6 32-bit, up to 240 MHz'], ['SRAM / ROM', '520 KB / 448 KB'], ['RTC memory', '16 KB (8 KB fast + 8 KB slow)'], ['External flash', '4 MB QSPI (inside the module)'], ['Wi-Fi', '802.11 b/g/n, 2.4 GHz, up to 150 Mbit/s'], ['Bluetooth', 'v4.2 BR/EDR + BLE'], ['GPIO', '34 on the chip (25 usable on this DevKit)'], ['ADC / DAC / Touch', '18 × 12-bit ADC · 2 × 8-bit DAC · 10 touch'], ['Interfaces', '4 × SPI, 2 × I²S, 2 × I²C, 3 × UART, SDIO, CAN (TWAI), Ethernet MAC, RMT, PWM'], ['Package', 'QFN-48 (5 × 5 mm on newer revisions; 6 × 6 mm D0WDQ6 on older)'], ['Voltage', '≈ 2.3 – 3.6 V (3.3 V on the DevKit)'], ['I/O level', '3.3 V only — pins are NOT 5 V tolerant']],
    how: [
      'Boot: the ROM bootloader reads the strapping pins → loads the second-stage bootloader from flash (0x1000) → reads the partition table (0x8000) → starts your app.',
      'Cores: Arduino `setup()` / `loop()` run on core 1 (APP_CPU). The Wi-Fi/Bluetooth stack runs on core 0 (PRO_CPU).',
      'Everything runs under FreeRTOS; `xTaskCreatePinnedToCore()` lets you place your own tasks on a core.',
      'Clock: the 40 MHz crystal feeds a PLL that creates the CPU (80/160/240 MHz) and APB (80 MHz) clocks.',
      'Open the SoC Architecture tab to see all the blocks inside this chip.'
    ],
    links: ['flash', 'xtal', 'shield', 'antenna'],
    ask: 'Which core runs your loop() by default? Which one runs Wi-Fi?',
    tip: 'Never apply 5 V to any GPIO. Use a level shifter or a voltage divider.'
  };

  P.flash = {
    name: 'SPI flash memory (4 MB)', cat: 'RF module · Memory',
    summary: 'The permanent storage: your program, Wi-Fi settings and this very website live here. It keeps data with the power off.',
    hi: 'Flash = almari / pen-drive. Bijli band hone par bhi program aur website yaad rehti hai.',
    specs: [['Typical part', 'Winbond W25Q32-class (32 Mbit = 4 MB)'], ['Interface', 'Quad SPI up to 80 MHz'], ['Wired to', 'GPIO6 – 11 (never use them!)'], ['Endurance', '≈ 100 000 erase cycles per sector'], ['Retention', '≈ 20 years'], ['Voltage', '3.3 V (selected by the MTDI strapping pin)']],
    how: [
      'The CPU executes code directly from flash through a cache (execute-in-place).',
      'Default Arduino partition table (default.csv, 4 MB): bootloader @0x1000 · partition table @0x8000 · NVS 20 KB @0x9000 · otadata 8 KB @0xE000 · app0 1.25 MB @0x10000 · app1 1.25 MB @0x150000 · LittleFS/SPIFFS ≈ 1.4 MB @0x290000 · coredump 64 KB @0x3F0000.',
      'In this project the website files are stored in the LittleFS partition (gzip-compressed) and served by the ESP32 web server.',
      'Flash can only be erased in 4 KB sectors, so avoid writing it in a fast loop — it wears out.'
    ],
    links: ['esp32', 'xtal'],
    ask: 'Why is it a bad idea to log a sensor to flash every millisecond?',
    tip: 'Use Preferences / NVS for small settings; use LittleFS for files.'
  };

  P.xtal = {
    name: '40 MHz crystal', cat: 'RF module · Clock',
    summary: 'A quartz crystal that vibrates 40 million times per second. It is the heartbeat all other clocks are built from.',
    hi: 'Crystal = dil ki dhadkan. Chip ki saari timing aur radio ki frequency isi se banti hai.',
    specs: [['Frequency', '40 MHz'], ['Accuracy', '≈ ±10 ppm'], ['Size', '≈ 3.2 × 2.5 mm, 4 pads'], ['Feeds', 'PLL → CPU 80/160/240 MHz, APB 80 MHz, RF synthesiser'], ['Optional', 'A 32.768 kHz crystal can be added on GPIO32/33 for a precise RTC']],
    how: ['Quartz is piezoelectric: voltage makes it vibrate, and its vibration makes a very stable voltage.', 'Wi-Fi and Bluetooth need an accurate reference; a wrong frequency means the radio drifts off-channel.'],
    links: ['esp32'],
    ask: '240 MHz CPU from a 40 MHz crystal — how? (Hint: PLL.)',
    tip: 'Do not touch or press the crystal with a metal probe while running — it can stop oscillating.'
  };

  P.rfmatch = {
    name: 'RF matching network', cat: 'RF module · Passive',
    summary: 'A few tiny capacitors and inductors between the chip and the antenna that match impedance and filter harmonics.',
    hi: 'Ye chip aur antenna ke beech ka "adapter" hai, taaki signal wapas reflect hokar waste na ho.',
    specs: [['Typical form', 'π-network (L-C-L / C-L-C)'], ['Target impedance', '50 Ω'], ['Also does', 'Low-pass filtering of harmonics']],
    how: ['If the chip and the antenna impedances do not match, part of the power is reflected back and lost.', 'The filter keeps unwanted harmonics below legal emission limits.'],
    links: ['antenna', 'esp32'],
    ask: 'What does "50 Ω" mean for RF connections?',
    tip: 'Never place a finger or scope probe on these parts while testing Wi-Fi range — it changes the tuning.'
  };

  /* ---- shared helper entries (used by "Connected to" chips) ---- */
  P.l_smd = {
    name: 'SMD components layer', cat: 'PCB layer 5 of 7',
    summary: 'All small surface-mount parts: USB connector, USB bridge, regulator, buttons, LEDs, transistors, resistors and capacitors.',
    hi: 'SMD = Surface Mount Device. Ye parts board ki sataha par chipke hote hain, chhed me nahi dale jaate.',
    specs: [['Parts here', 'USB, CP2102, AMS1117, 2 buttons, 2 LEDs, 2 transistors, resistors, capacitors'], ['Soldering', 'Reflow oven (solder paste) in the factory'], ['Sizes', '0402 / 0603 / 0805 passives; QFN, SOT-23, SOT-223 ICs']],
    how: ['SMD parts are smaller, cheaper and perform better at high frequency than through-hole parts.', 'Click any part on the board to learn what it does.'],
    links: ['usb', 'cp2102', 'ams1117'],
    ask: 'Why are the passive parts so small? What limits how small they can be?',
    tip: 'Use a hot-air station and flux to rework SMD parts, not a big soldering iron.'
  };

  P.l_header = {
    name: 'Header pin layer', cat: 'PCB layer 7 of 7',
    summary: 'The two rows of 15 male pins (2.54 mm pitch) that connect the ESP32 to breadboards and wires.',
    hi: 'Ye 30 pins hi aapka "bahar ki duniya" se connection hain.',
    specs: [['Pitch', '2.54 mm (0.1 inch)'], ['Row spacing', '≈ 22.86 mm (0.9 inch)'], ['Pin length', '≈ 11.5 mm total (6 mm above plastic)'], ['Count', '15 + 15 = 30']],
    how: ['Pins are plated through-holes soldered to both sides of the board.', 'Open the Pinout tab to see all functions per pin.'],
    links: ['p_EN', 'p_3V3'],
    ask: 'Which pins are power, which are GPIO?',
    tip: 'The board plugs into a standard breadboard and leaves one free hole row on each side.'
  };

  /* ---------------------------------------------------------------
   *  PINS  - 30 header pins
   *  side L = left column, R = right column (USB connector at the bottom)
   * --------------------------------------------------------------- */
  var pins = (D.pins = []);

  function pin(side, idx, silk, gpio, kind, o) {
    o = o || {};
    var p = {
      id: 'p_' + (gpio !== null && gpio !== undefined ? gpio : silk),
      side: side, idx: idx, silk: silk, gpio: gpio, kind: kind,
      alt: o.alt || '', adc: o.adc || '', touch: o.touch || '', dac: o.dac || '', rtc: o.rtc || '',
      bus: o.bus || [], inonly: !!o.inonly, strap: o.strap || '', note: o.note || '', warn: o.warn || '', boot: o.boot || ''
    };
    /* filter tags (Pinout tab ke chips) */
    var t = [];
    if (kind === 'power') t.push('power');
    if (kind === 'gnd') t.push('gnd');
    if (kind === 'en') t.push('power');
    if (p.adc.indexOf('ADC1') === 0) t.push('adc1');
    if (p.adc.indexOf('ADC2') === 0) t.push('adc2');
    if (p.touch) t.push('touch');
    if (p.dac) t.push('dac');
    if (p.rtc) t.push('rtc');
    if (p.bus.join(' ').indexOf('I2C') >= 0) t.push('i2c');
    if (p.bus.join(' ').indexOf('SPI') >= 0) t.push('spi');
    if (p.bus.join(' ').indexOf('UART') >= 0) t.push('uart');
    if (p.strap) t.push('strap');
    if (p.inonly) t.push('inonly');
    p.tags = t;
    /* usage = "kya main is pin ko use kar sakta hu?" (traffic-light rating shown in the UI)
     *   safe  : koi boot / flash / USB role nahi
     *   care  : strapping ya boot ke waqt signal deta hai
     *   input : sirf input
     *   avoid : USB serial se juda (GPIO1 / GPIO3)
     *   power : power / ground / reset pin */
    p.usage = (kind !== 'gpio') ? 'power'
      : (p.gpio === 1 || p.gpio === 3) ? 'avoid'
      : p.inonly ? 'input'
      : (p.strap || p.boot) ? 'care' : 'safe';
    pins.push(p);
    return p;
  }

  /* ---- LEFT column (top -> bottom) ---- */
  pin('L', 0, 'EN', null, 'en', { note: 'Chip enable (reset). Active-HIGH, pulled up. Pull LOW to reset the ESP32.' });
  pin('L', 1, 'VP', 36, 'gpio', { alt: 'SENSOR_VP', adc: 'ADC1_CH0', rtc: 'RTC_GPIO0', inonly: true, note: 'Input-only. Good for analog sensors.' });
  pin('L', 2, 'VN', 39, 'gpio', { alt: 'SENSOR_VN', adc: 'ADC1_CH3', rtc: 'RTC_GPIO3', inonly: true, note: 'Input-only. Good for analog sensors.' });
  pin('L', 3, 'D34', 34, 'gpio', { adc: 'ADC1_CH6', rtc: 'RTC_GPIO4', inonly: true, note: 'Input-only. Used as the potentiometer input in this project (Live tab).' });
  pin('L', 4, 'D35', 35, 'gpio', { adc: 'ADC1_CH7', rtc: 'RTC_GPIO5', inonly: true, note: 'Input-only. ADC1 keeps working while Wi-Fi is on.' });
  pin('L', 5, 'D32', 32, 'gpio', { alt: 'XTAL_32K_P', adc: 'ADC1_CH4', touch: 'T9', rtc: 'RTC_GPIO9', note: 'ADC1 + touch. Can host an optional 32.768 kHz crystal.' });
  pin('L', 6, 'D33', 33, 'gpio', { alt: 'XTAL_32K_N', adc: 'ADC1_CH5', touch: 'T8', rtc: 'RTC_GPIO8', note: 'ADC1 + touch. Can host an optional 32.768 kHz crystal.' });
  pin('L', 7, 'D25', 25, 'gpio', { adc: 'ADC2_CH8', dac: 'DAC1', rtc: 'RTC_GPIO6', note: '8-bit DAC output 1 (0 – 3.3 V).' });
  pin('L', 8, 'D26', 26, 'gpio', { adc: 'ADC2_CH9', dac: 'DAC2', rtc: 'RTC_GPIO7', note: '8-bit DAC output 2 (0 – 3.3 V).' });
  pin('L', 9, 'D27', 27, 'gpio', { adc: 'ADC2_CH7', touch: 'T7', rtc: 'RTC_GPIO17', note: 'General purpose, touch-capable.' });
  pin('L', 10, 'D14', 14, 'gpio', { alt: 'HSPI CLK', adc: 'ADC2_CH6', touch: 'T6', rtc: 'RTC_GPIO16', bus: ['HSPI CLK'], boot: 'Outputs a PWM signal for a moment at boot.' });
  pin('L', 11, 'D12', 12, 'gpio', { alt: 'HSPI MISO · MTDI', adc: 'ADC2_CH5', touch: 'T5', rtc: 'RTC_GPIO15', bus: ['HSPI MISO'], strap: 'MTDI: selects the flash voltage at boot', warn: 'If this pin is HIGH at boot the ESP32 sets the flash to 1.8 V and fails to start. Keep it LOW / floating at reset.' });
  pin('L', 12, 'D13', 13, 'gpio', { alt: 'HSPI MOSI', adc: 'ADC2_CH4', touch: 'T4', rtc: 'RTC_GPIO14', bus: ['HSPI MOSI'], note: 'Free GPIO, also second SPI bus data out.' });
  pin('L', 13, 'GND', null, 'gnd', { note: 'Ground (0 V). All grounds on the board are connected.' });
  pin('L', 14, 'VIN', null, 'power', { note: '5 V: output from USB (when plugged in) or input from an external 5 V supply.' });

  /* ---- RIGHT column (top -> bottom) ---- */
  pin('R', 0, 'D23', 23, 'gpio', { alt: 'VSPI MOSI', bus: ['VSPI MOSI'], note: 'Default SPI data-out (OLED, SD card, TFT).' });
  pin('R', 1, 'D22', 22, 'gpio', { alt: 'I²C SCL (default)', bus: ['I2C SCL'], note: 'Default I²C clock in the Arduino Wire library.' });
  pin('R', 2, 'TX0', 1, 'gpio', { alt: 'UART0 TX', bus: ['UART0 TX'], boot: 'Prints boot log at 115200 baud.', warn: 'Connected to the USB bridge. Using it for other things breaks Serial and uploads.' });
  pin('R', 3, 'RX0', 3, 'gpio', { alt: 'UART0 RX', bus: ['UART0 RX'], boot: 'HIGH at boot.', warn: 'Connected to the USB bridge. Keep it free for programming.' });
  pin('R', 4, 'D21', 21, 'gpio', { alt: 'I²C SDA (default)', bus: ['I2C SDA'], note: 'Default I²C data in the Arduino Wire library.' });
  pin('R', 5, 'D19', 19, 'gpio', { alt: 'VSPI MISO', bus: ['VSPI MISO'], note: 'Default SPI data-in.' });
  pin('R', 6, 'D18', 18, 'gpio', { alt: 'VSPI CLK', bus: ['VSPI CLK'], note: 'Default SPI clock.' });
  pin('R', 7, 'D5', 5, 'gpio', { alt: 'VSPI CS0', bus: ['VSPI CS'], strap: 'Controls SDIO slave timing (internal pull-up)', boot: 'Outputs a PWM signal for a moment at boot.', note: 'Default SPI chip-select.' });
  pin('R', 8, 'TX2', 17, 'gpio', { alt: 'UART2 TX', bus: ['UART2 TX'], note: 'Second hardware serial (e.g. GPS, GSM, RS-485).' });
  pin('R', 9, 'RX2', 16, 'gpio', { alt: 'UART2 RX', bus: ['UART2 RX'], note: 'Second hardware serial.' });
  pin('R', 10, 'D4', 4, 'gpio', { alt: 'HSPI HD', adc: 'ADC2_CH0', touch: 'T0', rtc: 'RTC_GPIO10', note: 'Touch-capable general purpose pin.' });
  pin('R', 11, 'D2', 2, 'gpio', { alt: 'On-board LED · HSPI WP', adc: 'ADC2_CH2', touch: 'T2', rtc: 'RTC_GPIO12', strap: 'Must be LOW / floating to enter download mode', note: 'Drives the on-board blue LED (HIGH = ON).' });
  pin('R', 12, 'D15', 15, 'gpio', { alt: 'HSPI CS0 · MTDO', adc: 'ADC2_CH3', touch: 'T3', rtc: 'RTC_GPIO13', bus: ['HSPI CS'], strap: 'MTDO: LOW at boot silences the boot log (internal pull-up)', boot: 'Outputs a PWM signal for a moment at boot.' });
  pin('R', 13, 'GND', null, 'gnd', { note: 'Ground (0 V).' });
  pin('R', 14, '3V3', null, 'power', { note: '3.3 V output from the AMS1117 regulator.' });

  /* silkscreen id clash fix: do GND pins unique ids */
  pins[13].id = 'p_GNDL';
  pins[28].id = 'p_GNDR';

  /* ---------------------------------------------------------------
   *  PIN USAGE  - traffic-light rating (p.usage)  +  PIN SECTIONS
   *  ---------------------------------------------------------------
   *  Pinout tab ke left panel me pins in SECTIONS me dikhte hain.
   *  Naya section chahiye? D.pinSections me ek object jodo:
   *     key, name, color, blurb (ek line), rows[], info{...}
   *     rows[] = [{ label, match(p), sub(p) }]   sub = tile ke neeche chhota text
   * --------------------------------------------------------------- */
  D.usage = {
    safe:  { name: 'Safe to use',   color: '#5fd38d', text: 'No boot, flash or USB role. Good first choice.' },
    care:  { name: 'Use with care', color: '#f2a65a', text: 'Has a role at boot or sends a signal while starting.' },
    input: { name: 'Input only',    color: '#6db4ff', text: 'Can read signals but cannot drive an output.' },
    avoid: { name: 'Avoid',         color: '#ef6b6b', text: 'Shared with the USB serial bridge.' },
    power: { name: 'Power',         color: '#c7cdd6', text: 'Supply, ground or reset.' }
  };

  function chN(s) { return s.replace(/^ADC\d_/, ''); }          // 'ADC1_CH6' -> 'CH6'
  function busSub(p) { return p.alt.replace(' (default)', ''); } // 'I²C SCL (default)' -> 'I²C SCL'
  function gpioNo(p) { return p.gpio === null ? '' : 'GPIO' + p.gpio; }

  D.pinSections = [
    { key: 'safe', name: 'Beginner-safe', color: '#5fd38d',
      blurb: '14 free GPIOs with no surprises',
      rows: [{ label: '', match: function (p) { return p.usage === 'safe'; }, sub: function (p) { return gpioNo(p); } }],
      info: {
        summary: 'These 14 GPIOs have no job at boot, no link to the flash chip or the USB bridge, and can both read and drive signals. Start with them for LEDs, buttons, relays and sensors.',
        hi: 'Naye ho? Pehle inhi pins se shuru karo — boot ka koi jhanjhat nahi.',
        specs: [['Pins', 'GPIO 4, 13, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33'], ['Direction', 'Input and output'], ['Logic level', '3.3 V only'], ['Current', '≲ 12 mA per pin']],
        how: ['The level at reset does not change how the chip starts, so any wiring is safe.', 'They are not shared with the USB serial bridge, so Serial and uploads keep working.', 'Most also do PWM, I²C, SPI or touch. See the other groups.'],
        tip: 'GPIO 4, 13, 25, 26 and 27 are ADC2 pins: they cannot read analog values while Wi-Fi is on. GPIO 32 and 33 can.',
        ask: 'GPIO12 looks like a normal pin. Why is it not in this list?'
      } },
    { key: 'power', name: 'Power and reset', color: '#ef6b6b',
      blurb: '3V3, VIN, GND and EN',
      rows: [
        { label: 'Supply', match: function (p) { return p.kind === 'power'; }, sub: function (p) { return p.silk === '3V3' ? '3.3 V out' : '5 V rail'; } },
        { label: 'Ground', match: function (p) { return p.kind === 'gnd'; }, sub: function () { return '0 V'; } },
        { label: 'Reset', match: function (p) { return p.kind === 'en'; }, sub: function () { return 'chip enable'; } }
      ],
      info: {
        summary: 'Five pins carry power and reset: 3V3 (regulated output), VIN (the 5 V from USB), two grounds and EN (reset).',
        hi: 'Bijli wale pins: 3V3 sensors ke liye, VIN 5 V ke liye, GND sabka common zero.',
        specs: [['3V3', '3.3 V from the AMS1117 regulator'], ['VIN', '≈ 5 V, same rail as the USB connector'], ['GND', '0 V — two pins, joined on the board'], ['EN', 'Reset. LOW restarts the chip']],
        how: ['Connect the GND of every sensor and supply to the ESP32 GND.', 'Do not draw more than a few hundred mA from 3V3. The regulator gets hot.', 'Touching EN to GND with a wire is the same as pressing the EN button.'],
        tip: 'Never feed 5 V into the 3V3 pin or into any GPIO.',
        ask: 'Why must two separately powered circuits share a common ground?'
      } },
    { key: 'analog', name: 'Analog', color: '#f2b04c',
      blurb: 'Read or output real voltages',
      rows: [
        { label: 'ADC1 (works with Wi-Fi)', match: function (p) { return p.adc.indexOf('ADC1') === 0; }, sub: function (p) { return chN(p.adc); } },
        { label: 'ADC2 (stops when Wi-Fi is on)', match: function (p) { return p.adc.indexOf('ADC2') === 0; }, sub: function (p) { return chN(p.adc); } },
        { label: 'DAC (analog output)', match: function (p) { return !!p.dac; }, sub: function (p) { return p.dac; } }
      ],
      info: {
        summary: 'ADC1 reads voltages while Wi-Fi is running. ADC2 shares hardware with Wi-Fi and fails when Wi-Fi is on. Two pins can also output a real analog voltage (DAC).',
        hi: 'Sensor ka analog value padhna ho to ADC1 (32–39) use karo. Wi-Fi chalu ho to ADC2 kaam nahi karta.',
        specs: [['ADC1 (6 pins)', 'GPIO 32, 33, 34, 35, 36, 39 — 12-bit, safe with Wi-Fi'], ['ADC2 (9 pins)', 'GPIO 2, 4, 12, 13, 14, 15, 25, 26, 27 — unusable while Wi-Fi is on'], ['DAC (2 pins)', 'GPIO 25 and 26 — 8-bit, 0 – 3.3 V'], ['Input range', '≈ 0 – 3.3 V with 11 dB attenuation']],
        how: ['analogRead(34) returns 0 – 4095 for 0 – 3.3 V.', 'The ADC is not perfectly linear near 0 V and 3.3 V. Calibrate if you need accuracy.', 'dacWrite(25, 128) outputs about 1.65 V.'],
        tip: 'Planning a Wi-Fi project with analog sensors? Wire them to GPIO 32 – 39 only.',
        ask: 'Which analog pins would you choose for a Wi-Fi weather station with three sensors?'
      } },
    { key: 'touch', name: 'Touch sensing', color: '#c58bff',
      blurb: 'Nine capacitive touch pins',
      rows: [{ label: '', match: function (p) { return !!p.touch; }, sub: function (p) { return p.touch; } }],
      info: {
        summary: 'Nine pins have built-in capacitive touch sensors. Bring a finger near the pin and the reading drops. No extra parts are needed.',
        hi: 'Bina button ke touch switch banao — bas ek wire ya foil pad lagao.',
        specs: [['Pins', 'T0 = GPIO4, T2 = GPIO2, T3 = GPIO15, T4 = GPIO13, T5 = GPIO12, T6 = GPIO14, T7 = GPIO27, T8 = GPIO33, T9 = GPIO32'], ['Read', 'touchRead(pin) gives a smaller number when touched'], ['Bonus', 'A touch can wake the ESP32 from deep sleep']],
        how: ['Each pin measures how long a tiny capacitor takes to charge. A finger adds capacitance.', 'Use a threshold (for example 30) to decide touched or not.'],
        tip: 'T1 (GPIO0) is on the BOOT button and is not on the header.',
        ask: 'How could you build a touch-controlled lamp with only a wire and a relay?'
      } },
    { key: 'comms', name: 'Communication', color: '#4cc9d8',
      blurb: 'I²C, SPI and UART buses',
      rows: [
        { label: 'I²C (two wires)', match: function (p) { return p.tags.indexOf('i2c') >= 0; }, sub: busSub },
        { label: 'SPI (fast, four wires)', match: function (p) { return p.tags.indexOf('spi') >= 0; }, sub: function (p) { return p.bus[0]; } },
        { label: 'UART (serial)', match: function (p) { return p.tags.indexOf('uart') >= 0; }, sub: busSub }
      ],
      info: {
        summary: 'Default pins for the three buses most modules use. The ESP32 can move almost any bus to other GPIOs through its GPIO matrix, but these defaults work with every library.',
        hi: 'Sensor, display ya GPS jodna ho to bus ke pins yahin se milenge.',
        specs: [['I²C', 'SDA = GPIO21, SCL = GPIO22'], ['SPI (VSPI)', 'MOSI = 23, MISO = 19, CLK = 18, CS = 5'], ['SPI (HSPI)', 'MOSI = 13, MISO = 12, CLK = 14, CS = 15'], ['UART0', 'TX = GPIO1, RX = GPIO3 (USB bridge)'], ['UART2', 'TX = GPIO17, RX = GPIO16']],
        how: ['I²C: many devices share two wires, each with its own address.', 'SPI: faster, one chip-select wire per device. Used for SD cards, TFT screens, LoRa.', 'UART: two devices, crossed TX to RX. UART2 is free for GPS or GSM modules.'],
        tip: 'Use HSPI only if you accept the strapping pins 12 and 15. VSPI is the easier choice.',
        ask: 'Your OLED uses I²C and your SD card uses SPI. Which pins do you wire?'
      } },
    { key: 'special', name: 'Special behaviour', color: '#ff8a4c',
      blurb: 'Strapping, input-only and wake pins',
      rows: [
        { label: 'Strapping (read at reset)', match: function (p) { return !!p.strap; }, sub: function (p) { return gpioNo(p); } },
        { label: 'Input-only (no output)', match: function (p) { return p.inonly; }, sub: function (p) { return gpioNo(p); } },
        { label: 'RTC (can wake from deep sleep)', match: function (p) { return !!p.rtc; }, sub: function (p) { return p.rtc.replace('RTC_GPIO', 'RTC '); } }
      ],
      info: {
        summary: 'Some pins behave differently from the rest. Strapping pins are read when the chip starts, input-only pins have no output driver, and RTC pins stay alive in deep sleep.',
        hi: 'Ye pins thode "nakhre wale" hain. Inka rule pehle jaan lo, phir wiring karo.',
        specs: [['Strapping', 'GPIO 12, 5, 2, 15 (GPIO0 sits on the BOOT button)'], ['Input-only', 'GPIO 34, 35, 36, 39 — no output, no pull-up or pull-down'], ['RTC wake', '15 pins can wake the ESP32 from deep sleep'], ['Flash', 'GPIO 6 – 11 run the flash chip and are not on this header']],
        how: ['At reset the chip reads the strapping pins to decide boot mode and flash voltage.', 'A wrong level on GPIO12 can stop the board from booting.', 'Input-only pins need an external resistor for buttons.'],
        tip: 'If upload or boot fails after wiring something new, unplug whatever is connected to GPIO 12, 2, 5 and 15 first.',
        ask: 'You connect a sensor that outputs HIGH at power-up to GPIO12. What happens?'
      } }
  ];

  /* Section ka info object (right panel isi se banta hai) */
  D.pinSectionInfo = function (sec) {
    var o = sec.info, ids = [];
    pins.forEach(function (p) { if (sec.rows.some(function (r) { return r.match(p); })) ids.push(p.silk); });
    return { id: 'sec_' + sec.key, name: sec.name, cat: 'Pin group', summary: o.summary, hi: o.hi, specs: o.specs, how: o.how, tip: o.tip, ask: o.ask, links: [], section: sec, count: ids.length };
  };

  /* Pin ka poora "info" object banata hai (UI isi ko use karta hai) */
  D.pinInfo = function (p) {
    var isGpio = p.kind === 'gpio';
    var title, cat, summary, hi, specs = [], how = [], tip = '', ask = '', links = [];

    if (p.kind === 'power' && p.silk === '3V3') {
      title = '3V3 — regulated 3.3 V'; cat = 'Power pin';
      summary = 'Output of the AMS1117 regulator. Powers the ESP32 module and your 3.3 V sensors.';
      hi = '3V3 = ESP32 ki "khurak" — saare 3.3 V sensors yahin se chalte hain.';
      specs = [['Voltage', '3.3 V'], ['Source', 'AMS1117-3.3'], ['Typical external load', '≲ 300 – 500 mA (heat limited)'], ['Alt use', 'Can be a 3.3 V INPUT if you bypass USB (do not use both)']];
      how = ['Every 3.3 V sensor (BME280, OLED, MPU6050 …) takes power here.', 'The ESP32 itself draws 80 – 240 mA, with brief 300 – 500 mA Wi-Fi peaks, so keep the external load small.'];
      tip = 'Never connect 3V3 to 5 V or to GND. Never feed 5 V into this pin.';
      ask = 'Can you power a 5 V relay module from this pin? Why or why not?';
      links = ['ams1117', 'c_out'];
    } else if (p.kind === 'power') {
      title = 'VIN — 5 V rail'; cat = 'Power pin';
      summary = 'Directly connected to the USB 5 V rail. With USB plugged in it supplies ≈ 5 V; without USB you can feed 5 V here.';
      hi = 'VIN = 5 V ka tap. USB laga ho to yahan se 5 V sensors / servo chala sakte ho.';
      specs = [['Voltage', '≈ 5 V (USB level)'], ['As output', 'Up to the USB current limit (≈ 500 mA shared with the ESP32)'], ['As input', '5 V recommended; the AMS1117 tolerates more but runs very hot'], ['Protection', 'Varies by clone — often none']];
      how = ['VIN feeds the AMS1117 input, which makes 3.3 V.', 'Higher input voltage means more heat in the regulator: P = (Vin − 3.3) × I.'];
      tip = 'Do not power the board from VIN and USB from two different supplies at once.';
      ask = 'Which devices on a robot would you power from VIN instead of 3V3?';
      links = ['ams1117', 'usb'];
    } else if (p.kind === 'gnd') {
      title = 'GND — ground (0 V)'; cat = 'Power pin';
      summary = 'Common reference for every voltage on the board.';
      hi = 'GND = sabka common zero. Har sensor ka GND ESP32 ke GND se jodna zaroori hai.';
      specs = [['Voltage', '0 V'], ['Count', '2 pins (one on each side) — all connected']];
      how = ['A voltage is always measured relative to something; GND is that reference.', 'Always connect the GND of external supplies and sensors to the ESP32 GND.'];
      tip = 'Floating or missing ground is the #1 reason for "random values" on sensors.';
      ask = 'Why must two separately-powered circuits share a common ground?';
      links = ['l_bottom'];
    } else if (p.kind === 'en') {
      title = 'EN — chip enable / reset'; cat = 'Control pin';
      summary = 'HIGH = ESP32 runs. LOW = ESP32 held in reset. Has a 10 kΩ pull-up and a delay capacitor.';
      hi = 'EN ko GND se chhuo to ESP32 restart ho jata hai.';
      specs = [['Logic level', '3.3 V'], ['Idle', 'HIGH (pull-up)'], ['Reset', 'Pull LOW for ≥ a few µs'], ['Connected to', 'EN button + RTS transistor']];
      how = ['Touching EN to GND with a jumper wire = same as pressing the EN button.'];
      tip = 'Use it to reset the ESP32 from an external watchdog IC.';
      ask = 'How would you make the ESP32 restart from another microcontroller?';
      links = ['btn_en', 'r_en', 'c_en'];
    } else {
      title = 'GPIO' + p.gpio + ' · silkscreen "' + p.silk + '"';
      cat = 'GPIO pin, ' + (p.side === 'L' ? 'left' : 'right') + ' row, position ' + (p.idx + 1);
      summary = p.note || ('GPIO' + p.gpio + ' is a general-purpose pin' + (p.alt ? ' that doubles as ' + p.alt : '') + '.');
      hi = 'GPIO = General Purpose Input/Output: ek pin jo code se input ya output bana sakte ho.';
      specs.push(['GPIO number', String(p.gpio)]);
      specs.push(['Direction', p.inonly ? 'INPUT ONLY (no output driver, no internal pull-up/down)' : 'Input / Output']);
      if (p.adc) specs.push(['ADC', p.adc + (p.adc.indexOf('ADC2') === 0 ? ' (unusable while Wi-Fi is on)' : ' (works with Wi-Fi)')]);
      if (p.touch) specs.push(['Touch sensor', p.touch]);
      if (p.dac) specs.push(['DAC', p.dac + ' (8-bit)']);
      if (p.rtc) specs.push(['RTC GPIO', p.rtc + ' — can wake the ESP32 from deep-sleep']);
      if (p.alt) specs.push(['Special function', p.alt]);
      if (p.strap) specs.push(['Strapping pin', p.strap]);
      if (p.boot) specs.push(['At boot', p.boot]);
      specs.push(['Logic level', '3.3 V — NOT 5 V tolerant']);
      specs.push(['Current', 'keep ≲ 12 mA per pin (abs. max 40 mA)']);
      how = [
        'Any GPIO that is not input-only can also generate PWM (LEDC) and connect to most peripherals through the GPIO matrix.',
        'In the Arduino IDE use the number: pinMode(' + p.gpio + ', OUTPUT);'
      ];
      if (p.warn) tip = p.warn;
      else if (p.inonly) tip = 'Input-only pins have no internal pull-up/pull-down — add an external resistor for buttons.';
      else tip = 'Best-practice pins for simple I/O: 4, 13, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33.';
      ask = 'Which peripherals could this pin connect to besides plain digital I/O?';
      links = [];
      if (p.gpio === 2) links = ['led_user'];
      if (p.gpio === 1 || p.gpio === 3) links = ['cp2102'];
    }
    return { id: p.id, name: title, cat: cat, summary: summary, hi: hi, specs: specs, how: how, tip: tip, ask: ask, links: links, pin: p };
  };

  /* ---------------------------------------------------------------
   *  SoC  - ESP32 chip ke andar ke blocks (floorplan grid: col,row,w,h)
   *  Grid 14 columns x 15 rows. 1 cell = 4 mm in the 3D scene.
   * --------------------------------------------------------------- */
  D.socGroups = {
    rf:    { name: 'RF front-end',        color: '#ff9f43' },
    radio: { name: 'Radio digital',       color: '#ee5a9b' },
    cpu:   { name: 'Processors',          color: '#4d8dff' },
    mem:   { name: 'Memory',              color: '#43d18c' },
    bus:   { name: 'Buses & DMA',         color: '#8d9bb0' },
    io:    { name: 'Peripherals',         color: '#2fd0e6' },
    sys:   { name: 'Security, power and RTC', color: '#f1c40f' }
  };

  D.soc = [
    /* ---- Row 0-1 : RF ---- */
    { id: 'rf_ant', group: 'rf', c: 0, r: 0, w: 4, h: 2, h3: 1.5, label: 'Antenna switch\n+ Balun',
      name: 'Antenna switch + balun',
      summary: 'Connects the single antenna to either the transmitter or the receiver, and converts between balanced (on-chip) and single-ended (antenna) signals.',
      hi: 'Ek hi antenna Wi-Fi aur Bluetooth dono ke liye. Ye switch decide karta hai ki abhi bhejna hai ya sunna.',
      specs: [['Function', 'TX/RX switching, balun'], ['Antenna', '1 (shared by Wi-Fi + Bluetooth)'], ['External', 'Matching network on the module']],
      how: ['Wi-Fi and Bluetooth take turns on the antenna (time-division coexistence).'], fact: 'The balun is why the chip pins "RFIN/RFOUT" can drive a single-ended 50 Ω PCB antenna.' },
    { id: 'rf_rx', group: 'rf', c: 4, r: 0, w: 3, h: 2, h3: 1.5, label: 'RF receiver\nLNA · mixer',
      name: 'RF receiver',
      summary: 'Amplifies the weak antenna signal, mixes it down to baseband and digitises it.',
      hi: 'Hawa se aane wala bahut kamzor signal yahan bada kiya jata hai.',
      specs: [['Chain', 'LNA → mixer → filters → ADC (I/Q)'], ['Sensitivity', 'about −97 dBm (802.11b, 1 Mbit/s)']],
      how: ['A Low-Noise Amplifier (LNA) boosts the signal without adding much noise.', 'Mixing with the local oscillator moves 2.4 GHz down to near 0 Hz (baseband).'], fact: 'A Wi-Fi signal at the antenna can be a million times weaker than the transmit power.' },
    { id: 'rf_tx', group: 'rf', c: 7, r: 0, w: 3, h: 2, h3: 1.5, label: 'RF transmitter\nPower amp',
      name: 'RF transmitter',
      summary: 'Converts baseband data to 2.4 GHz and amplifies it with an on-chip power amplifier.',
      hi: 'Data ko radio wave me badal kar hawa me bhejta hai.',
      specs: [['Output power', 'up to about +20 dBm (≈ 100 mW) — lower for fast OFDM rates'], ['Current', '≈ 160 – 260 mA while transmitting']],
      how: ['The power amplifier causes the 300 – 500 mA peaks that need good decoupling.', 'Transmit power can be reduced with WiFi.setTxPower() to save current.'], fact: 'Lowering TX power is a quick way to reduce supply noise problems.' },
    { id: 'clk', group: 'rf', c: 10, r: 0, w: 4, h: 2, h3: 1.2, label: 'Clock generator\nPLL · 40 MHz',
      name: 'Clock generator + PLL',
      summary: 'Turns the 40 MHz crystal into every clock the chip needs.',
      hi: '40 MHz ki ek dhadkan se baaki saari speeds bana di jaati hain.',
      specs: [['Crystal', '40 MHz'], ['PLL', '320 MHz / 480 MHz'], ['CPU clock', '80 / 160 / 240 MHz'], ['APB bus', '80 MHz'], ['RTC clocks', '150 kHz RC · 8 MHz RC (+ optional 32.768 kHz xtal)']],
      how: ['setCpuFrequencyMhz(80) lowers CPU speed to save power.', 'The slow RTC clocks keep running when the CPUs sleep.'], fact: 'Lower CPU clock is the easiest power saving: 240 → 80 MHz cuts CPU current by more than half.' },

    /* ---- Row 2-3 : radio digital ---- */
    { id: 'wifi_mac', group: 'radio', c: 0, r: 2, w: 4, h: 2, h3: 2, label: 'Wi-Fi MAC',
      name: 'Wi-Fi MAC (802.11 b/g/n)',
      summary: 'Hardware that handles Wi-Fi frames: channel access, retries, acknowledgements, aggregation and encryption hooks.',
      hi: 'Wi-Fi ke packet ka "post office": kab bhejna hai, ack mila ya nahi, sab yahi dekhta hai.',
      specs: [['Standards', '802.11 b/g/n (2.4 GHz)'], ['Modes', 'Station · SoftAP · Station + SoftAP · Promiscuous'], ['Security', 'WPA / WPA2 / WPA2-Enterprise / WPS'], ['Max rate', '150 Mbit/s (HT40)'], ['Extra', 'ESP-NOW (router-less peer-to-peer)']],
      how: ['Your ESP32 here runs in STA mode: it joins your phone hotspot and receives an IP via DHCP.', 'The Wi-Fi software stack runs on core 0 and talks to this hardware.'], fact: 'Real-world TCP throughput is much lower than 150 Mbit/s — about 10 – 20 Mbit/s.' },
    { id: 'wifi_bb', group: 'radio', c: 4, r: 2, w: 3, h: 2, h3: 2, label: 'Wi-Fi baseband',
      name: 'Wi-Fi baseband',
      summary: 'Encodes bits into radio symbols (DSSS/CCK and OFDM) and decodes them back.',
      hi: 'Bits ko radio ki "bhasha" (modulation) me badalta hai.',
      specs: [['Modulation', 'DSSS, CCK, OFDM (BPSK … 64-QAM)'], ['Channel width', '20 MHz / 40 MHz']],
      how: ['Uses FFT/IFFT hardware for OFDM.'], fact: 'Wi-Fi 4 (802.11n) is the newest Wi-Fi generation supported by the original ESP32.' },
    { id: 'bt_bb', group: 'radio', c: 7, r: 2, w: 3, h: 2, h3: 2, label: 'Bluetooth\nbaseband',
      name: 'Bluetooth baseband',
      summary: 'Modulation / demodulation for Bluetooth Classic and BLE.',
      hi: 'Bluetooth ka modem.',
      specs: [['Modulation', 'GFSK, π/4-DQPSK, 8-DPSK'], ['Version', 'Bluetooth v4.2 BR/EDR + BLE']],
      how: ['Classic = audio (A2DP) and serial (SPP). BLE = low-power sensors and beacons.'], fact: 'ESP32 can do Wi-Fi and BLE at the same time because the radio is time-shared.' },
    { id: 'bt_lc', group: 'radio', c: 10, r: 2, w: 4, h: 2, h3: 2, label: 'Bluetooth link\ncontroller',
      name: 'Bluetooth link controller',
      summary: 'Runs the Bluetooth timing, packet scheduling and low-level protocol.',
      hi: 'Bluetooth ka traffic police.',
      specs: [['Role', 'Link layer / HCI'], ['Host stack', 'Bluedroid or NimBLE on the CPU']],
      how: ['The "host" part of the stack (GATT, GAP) is software on the CPU; only the link controller is hardware.'], fact: 'NimBLE uses much less RAM than Bluedroid — useful when running Wi-Fi + BLE.' },

    /* ---- Row 4-6 : processors ---- */
    { id: 'cpu0', group: 'cpu', c: 0, r: 4, w: 4, h: 3, h3: 3, label: 'CORE 0\nPRO_CPU',
      name: 'Core 0 — PRO_CPU (protocol CPU)',
      summary: 'First Xtensa LX6 core. By default it runs the Wi-Fi / Bluetooth protocol stacks and system tasks.',
      hi: 'Core 0 = "network wala" dimaag. Wi-Fi aur Bluetooth ka kaam yahi sambhalta hai.',
      specs: [['Architecture', 'Xtensa LX6, 32-bit RISC'], ['Clock', 'up to 240 MHz'], ['FPU', 'Single-precision hardware FPU'], ['Peak', '≈ 600 DMIPS with both cores'], ['Windowed registers', '64 physical, windowed']],
      how: ['Core 0 and core 1 have the same instruction set and see the same memory.', 'Use xTaskCreatePinnedToCore(task, "name", 4096, NULL, 1, NULL, 0) to run code here.'], fact: 'Heavy code on core 0 can starve Wi-Fi and cause disconnects.' },
    { id: 'cpu1', group: 'cpu', c: 4, r: 4, w: 4, h: 3, h3: 3, label: 'CORE 1\nAPP_CPU',
      name: 'Core 1 — APP_CPU (application CPU)',
      summary: 'Second Xtensa LX6 core. The Arduino loop() runs here by default.',
      hi: 'Core 1 = "aapka program" wala dimaag. setup() aur loop() yahan chalte hain.',
      specs: [['Architecture', 'Xtensa LX6, 32-bit'], ['Clock', 'up to 240 MHz'], ['Arduino task', 'loopTask pinned to core 1'], ['Can be disabled', 'Yes (single-core builds)']],
      how: ['Printing xPortGetCoreID() inside loop() shows 1.', 'Both cores share SRAM; use mutexes / queues to share data safely.'], fact: 'This web server\'s handleClient() runs on core 1 inside loop().' },
    { id: 'cache', group: 'cpu', c: 8, r: 4, w: 3, h: 3, h3: 2, label: 'Cache + MMU\nFlash ctrl',
      name: 'Cache + MMU (flash controller)',
      summary: 'Maps external flash into the address space so the CPU can run code from it directly, using a small fast cache.',
      hi: 'Flash dheere hai; cache uski "fast copy" rakhta hai jisse program tez chalta hai.',
      specs: [['Cache', 'Up to 64 KB of SRAM0 (32 KB per core)'], ['Flash access', 'SPI0 / SPI1, quad SPI up to 80 MHz'], ['Technique', 'Execute-in-place (XIP)']],
      how: ['A cache miss costs many cycles because flash is slow.', 'Interrupt handlers marked IRAM_ATTR live in RAM, so they never wait for the flash.'], fact: 'Writing to flash stops the cache for a moment — that is why flash writes pause other tasks.' },
    { id: 'dma', group: 'bus', c: 11, r: 4, w: 3, h: 3, h3: 1.6, label: 'DMA\ncontrollers',
      name: 'DMA controllers',
      summary: 'Move data between memory and peripherals without involving the CPU.',
      hi: 'DMA = chhota "delivery boy": CPU ko bina bole data memory se peripheral tak pahuncha deta hai.',
      specs: [['Used by', 'SPI, I²S, SDIO, UART, Ethernet, ADC (I²S mode)'], ['Mode', 'Linked-list descriptors']],
      how: ['Streaming audio through I²S uses DMA so the CPU can do other work.'], fact: 'DMA lets an ESP32 stream hundreds of kilobytes per second without lag.' },

    /* ---- Row 7 : AHB bus bar ---- */
    { id: 'bus', group: 'bus', c: 0, r: 7, w: 14, h: 1, h3: 0.8, label: 'INTERCONNECT   I-Bus · D-Bus · AHB',
      name: 'Interconnect (I-Bus, D-Bus, AHB)',
      summary: 'The highways that connect the CPUs to memory and peripherals.',
      hi: 'Chip ke andar ka highway — jis par data tez raftaar se chalta hai.',
      specs: [['I-Bus', 'Instruction fetch'], ['D-Bus', 'Data read / write'], ['AHB', 'High-speed system bus (DMA, SDIO, Ethernet)'], ['APB', '80 MHz peripheral bus (see below)']],
      how: ['Both cores access all memory through arbitrated buses, so they can both read the same SRAM.'], fact: 'Memory bandwidth, not CPU speed, is often the real limit.' },

    /* ---- Row 8-9 : memory ---- */
    { id: 'rom', group: 'mem', c: 0, r: 8, w: 3, h: 2, h3: 1.3, label: 'ROM\n448 KB',
      name: 'ROM (448 KB)',
      summary: 'Read-only code burnt into the chip at the factory: the first-stage bootloader and many core libraries.',
      hi: 'ROM = chip ka "janam se mila" program. Badla nahi ja sakta.',
      specs: [['Size', '448 KB (ROM0 384 KB + ROM1 64 KB)'], ['Contains', 'Boot ROM, RTOS & crypto helpers, Wi-Fi/BT PHY routines'], ['Writable', 'No']],
      how: ['After power-up the CPU starts executing here. It reads the strapping pins and loads the second-stage bootloader from flash.'], fact: 'Using ROM functions saves flash and RAM in your own firmware.' },
    { id: 'sram', group: 'mem', c: 3, r: 8, w: 4, h: 2, h3: 1.8, label: 'SRAM\n520 KB',
      name: 'SRAM (520 KB)',
      summary: 'Fast working memory for variables, stack and heap. Contents are lost when power is removed.',
      hi: 'SRAM = study table: kaam karte waqt saamne rakhi cheezein, bijli jaate hi saaf.',
      specs: [['Total', '520 KB (SRAM0 192 KB · SRAM1 128 KB · SRAM2 200 KB)'], ['Free heap in Arduino', '≈ 300 KB at boot (less after Wi-Fi starts)'], ['Largest contiguous block', 'Smaller than the total free heap'], ['Speed', 'Single-cycle access']],
      how: ['The Live tab shows the real free heap of your board in bytes.', 'Dynamic memory (new, malloc, String) comes from the heap — use fixed buffers to avoid fragmentation.'], fact: 'If heap free keeps falling, your code has a memory leak.' },
    { id: 'rtcmem', group: 'mem', c: 7, r: 8, w: 3, h: 2, h3: 1.3, label: 'RTC memory\n8 KB + 8 KB',
      name: 'RTC memory (16 KB)',
      summary: 'Small memory that keeps its content during deep-sleep.',
      hi: 'Deep-sleep me bhi yaad rakhne wali chhoti notebook.',
      specs: [['RTC FAST', '8 KB — CPU only; used at wake-up'], ['RTC SLOW', '8 KB — shared with the ULP coprocessor'], ['Attribute', 'RTC_DATA_ATTR int counter;']],
      how: ['A counter stored with RTC_DATA_ATTR survives deep-sleep reboots but not a full power loss.'], fact: 'Perfect for "boot count" demos in a deep-sleep workshop.' },
    { id: 'flashio', group: 'mem', c: 10, r: 8, w: 4, h: 2, h3: 1.0, label: 'EXTERNAL FLASH\n4 MB · QSPI (off-die)',
      name: 'External SPI flash (off-chip)',
      summary: 'Not part of the silicon: a separate flash chip inside the module, connected through the cache/flash controller on GPIO6 – 11.',
      hi: 'Ye chip ke andar nahi — module me alag se laga hai. Program aur website yahin rehti hai.',
      specs: [['Capacity', '4 MB typical'], ['Interface', 'Quad SPI, up to 80 MHz'], ['Pins', 'GPIO6 – 11 (reserved)']],
      how: ['See the flash part in the 3D board for the partition map.'], fact: 'The ESP32-WROVER variant adds PSRAM here too; ESP-WROOM-32 does not.' },

    /* ---- Row 10 : APB bar ---- */
    { id: 'apb', group: 'bus', c: 0, r: 10, w: 14, h: 1, h3: 0.8, label: 'APB PERIPHERAL BUS  ·  80 MHz',
      name: 'APB peripheral bus',
      summary: 'The 80 MHz bus that connects the CPUs to peripheral register blocks.',
      hi: 'Peripherals tak jaane wali chhoti sadak.',
      specs: [['Clock', '80 MHz'], ['Access', 'Memory-mapped registers']],
      how: ['Reading a GPIO register or setting up a UART goes over APB.'], fact: 'APB clock is the base for UART baud and I²C/SPI timing.' },

    /* ---- Row 11-12 : peripherals ---- */
    { id: 'gpio', group: 'io', c: 0, r: 11, w: 3, h: 2, h3: 1.4, label: 'GPIO matrix\n+ IO MUX',
      name: 'GPIO matrix + IO MUX',
      summary: 'Routes any peripheral signal to (almost) any pin.',
      hi: 'Ye "patch panel" hai: koi bhi peripheral signal koi bhi pin par laga sakte ho.',
      specs: [['GPIO pads', '34 (some input-only)'], ['Matrix', 'Routes 100+ peripheral signals'], ['IO MUX', 'Direct fast path for fixed pins (SPI up to 80 MHz)'], ['Pull-ups', 'Internal ≈ 45 kΩ pull-up / pull-down (not on GPIO34 – 39)']],
      how: ['Wire.begin(SDA, SCL) can use any two output-capable pins.', 'Direct IO MUX pins are required for the fastest SPI.'], fact: 'This flexibility is a big reason the ESP32 is popular for prototyping.' },
    { id: 'uart', group: 'io', c: 3, r: 11, w: 2, h: 2, h3: 1.4, label: 'UART\n×3',
      name: 'UART ×3',
      summary: 'Three hardware serial ports with hardware flow control.',
      hi: 'Serial communication ke teen raste.',
      specs: [['UART0', 'USB bridge — GPIO1 / 3'], ['UART1', 'Default pins 9 / 10 are flash — remap them'], ['UART2', 'GPIO17 (TX) / GPIO16 (RX)'], ['Max speed', 'up to 5 Mbit/s']],
      how: ['Serial2.begin(9600, SERIAL_8N1, 16, 17); starts UART2.'], fact: 'UART2 is perfect for GPS, GSM and RS-485 modules.' },
    { id: 'spi', group: 'io', c: 5, r: 11, w: 2, h: 2, h3: 1.4, label: 'SPI\n×4',
      name: 'SPI ×4',
      summary: 'Four SPI controllers. Two (SPI0 / SPI1) talk to flash; HSPI and VSPI are free for you.',
      hi: 'Tez serial bus — display, SD card, sensors ke liye.',
      specs: [['SPI0 / SPI1', 'Flash + cache (internal)'], ['SPI2 = HSPI', 'GPIO14 / 12 / 13 / 15'], ['SPI3 = VSPI', 'GPIO18 / 19 / 23 / 5'], ['Speed', 'up to 80 MHz']],
      how: ['Used for TFT displays, SD cards, LoRa, ADCs.'], fact: 'DMA makes SPI displays fast.' },
    { id: 'i2c', group: 'io', c: 7, r: 11, w: 3, h: 2, h3: 1.4, label: 'I²C ×2\nI²S ×2',
      name: 'I²C ×2 and I²S ×2',
      summary: 'I²C: two-wire bus for sensors. I²S: digital audio bus (also used for fast ADC/DAC and parallel LCD/camera).',
      hi: 'I²C = 2 taar me kai sensors. I²S = digital audio.',
      specs: [['I²C', '2 controllers, master/slave, 100 kHz / 400 kHz (up to 1 MHz)'], ['Default pins', 'SDA GPIO21 · SCL GPIO22'], ['I²S', '2 controllers, with DMA']],
      how: ['Use external pull-up resistors (≈ 4.7 kΩ) on SDA and SCL.'], fact: 'One I²C bus can hold many sensors, each with its own address.' },
    { id: 'pwm', group: 'io', c: 10, r: 11, w: 4, h: 2, h3: 1.4, label: 'LEDC PWM · RMT\nPCNT · MCPWM',
      name: 'PWM, RMT, pulse counter, motor PWM',
      summary: 'Timer-based blocks for LED dimming, servo control, IR remotes, NeoPixels, encoders and motor drivers.',
      hi: 'LED dim karna, servo ghumana, IR remote — sab yahan se.',
      specs: [['LEDC', '16 PWM channels (8 high-speed + 8 low-speed)'], ['RMT', '8 channels — IR, WS2812 NeoPixel'], ['PCNT', '8 pulse counters — rotary encoders'], ['MCPWM', '2 units — BLDC / DC motor control']],
      how: ['ledcWrite(channel, duty) sets the brightness of an LED.'], fact: 'PWM is done in hardware: the CPU is free while the LED fades.' },

    /* ---- Row 13-14 : analog + system ---- */
    { id: 'adc', group: 'io', c: 0, r: 13, w: 3, h: 2, h3: 1.4, label: 'ADC ×2 · DAC ×2\nTouch ×10',
      name: 'ADC ×2, DAC ×2, touch ×10',
      summary: 'Analog front-end: converts voltages to numbers, creates analog output voltages, and senses capacitive touch.',
      hi: 'Analog duniya ka darwaza: potentiometer, LDR, LM35 yahin se padhe jaate hain.',
      specs: [['ADC', '2 SAR ADCs, 12-bit, 18 channels (ADC1: 8 · ADC2: 10)'], ['Input range', '≈ 0 – 3.3 V (with 11 dB attenuation); nonlinear near the ends'], ['ADC2', 'Cannot be used while Wi-Fi is active'], ['DAC', '2 × 8-bit on GPIO25 / GPIO26'], ['Touch', '10 capacitive inputs'], ['Also', 'Internal temperature sensor (approximate)']],
      how: ['This project\'s ADC demo reads GPIO34 (ADC1_CH6), which keeps working with Wi-Fi.'], fact: 'ESP32 ADC is not very linear. For accurate readings, use calibration or an external ADC.' },
    { id: 'cansd', group: 'io', c: 3, r: 13, w: 3, h: 2, h3: 1.4, label: 'CAN · SDIO\nEthernet MAC',
      name: 'TWAI (CAN), SDIO, Ethernet MAC',
      summary: 'Industrial and storage interfaces.',
      hi: 'Car network (CAN), SD card, aur wired Ethernet ke liye.',
      specs: [['TWAI', 'CAN 2.0B, up to 1 Mbit/s (needs a transceiver)'], ['SDIO', 'Host (SD card, 4-bit) + slave'], ['Ethernet MAC', 'RMII, needs an external PHY (e.g. LAN8720)']],
      how: ['CAN is used in cars and industry.'], fact: 'Several Ethernet-based ESP32 boards use the on-chip MAC.' },
    { id: 'crypto', group: 'sys', c: 6, r: 13, w: 3, h: 2, h3: 1.6, label: 'Crypto + eFuse\nAES·SHA·RSA·RNG',
      name: 'Crypto accelerators + eFuse',
      summary: 'Hardware AES, SHA, RSA and a random number generator, plus one-time-programmable eFuse bits for keys and secure boot.',
      hi: 'Security ka tijori: encryption tez, aur keys ek baar likhne ke baad badli nahi ja sakti.',
      specs: [['AES', '128 / 192 / 256-bit'], ['SHA', 'SHA-1 / 224 / 256 / 384 / 512'], ['RSA', 'Up to 4096-bit (accelerator)'], ['RNG', 'Hardware random number generator'], ['eFuse', '1 Kbit one-time programmable: MAC address, keys, flags'], ['Features', 'Secure boot, flash encryption']],
      how: ['TLS / HTTPS on the ESP32 uses these accelerators for speed.'], fact: 'The factory MAC address is burnt into eFuse — it cannot be changed.' },
    { id: 'timers', group: 'sys', c: 9, r: 13, w: 2, h: 2, h3: 1.4, label: 'Timers +\nWatchdogs',
      name: 'Timers and watchdogs',
      summary: 'Four 64-bit hardware timers, system watchdogs and the brown-out detector.',
      hi: 'Watchdog = "kutta" jo agar program atak jaye to board restart kar deta hai.',
      specs: [['General timers', '4 × 64-bit'], ['Watchdogs', '2 × main system + 1 × RTC'], ['Brown-out', 'Resets the chip if the supply drops too low (≈ 2.4 V default)']],
      how: ['If loop() blocks too long on a core, the task watchdog prints "Task watchdog got triggered" and resets.'], fact: 'Calling delay() inside a long interrupt handler is a classic cause of watchdog resets.' },
    { id: 'ulp', group: 'sys', c: 11, r: 13, w: 3, h: 2, h3: 1.4, label: 'RTC · ULP · PMU',
      name: 'RTC, ULP coprocessor, power management',
      summary: 'A tiny always-on subsystem that can read sensors and wake the main CPUs while they sleep.',
      hi: 'Jab dono bade CPU so rahe hain, ye chhota chowkidaar jaagta rehta hai.',
      specs: [['ULP', 'Ultra-low-power coprocessor, can run ADC / I²C / GPIO reads in deep-sleep'], ['Deep-sleep current', '≈ 10 µA (chip only)'], ['Power domains', 'RTC, digital core, Wi-Fi/BT, flash …'], ['Wake sources', 'Timer, touch, ext0 / ext1 (RTC GPIOs), ULP']],
      how: ['esp_deep_sleep_start() powers down both cores but keeps RTC memory and the ULP.', 'On this DevKit the CP2102, LED and AMS1117 draw milliamps, so real board deep-sleep current is much higher than 10 µA.'], fact: 'Battery projects use bare modules or low-quiescent regulators to reach µA-level sleep.' }
  ];

  /* ---------------------------------------------------------------
   *  TOUR  - guided steps
   *  action: tab ('board' | 'pinout' | 'soc' | 'live'), explode (0..1), shield (bool),
   *          flow ('power' | 'usb' | 'wifi' | null), focus (part id | 'overview' | soc id), labels (bool)
   * --------------------------------------------------------------- */
  D.tour = [
    { title: 'Welcome to the ESP32 DevKit V1', focus: 'overview', tab: 'board', explode: 0, shield: false, flow: null, labels: true,
      text: 'This is not just a chip — it is a development board: ESP32 module + USB bridge + power regulator + buttons + LEDs + pin headers on one PCB. Every part you see here is real and is on the board in front of you.',
      hi: 'Ye sirf chip nahi, poora "development board" hai. Aaj hum iska har hissa kholkar samjhenge.' },
    { title: 'Power comes in', focus: 'usb', tab: 'board', explode: 0, shield: false, flow: 'power', labels: true,
      text: 'The Micro-USB connector brings 5 V from your PC or charger. It flows through the input capacitor into the AMS1117 regulator, which makes a steady 3.3 V for the ESP32 and the 3V3 pin.',
      hi: 'USB se 5 V aata hai → AMS1117 use 3.3 V banata hai → ESP32 chalta hai. Dekho laal kan (particles) ka raasta.' },
    { title: 'The regulator', focus: 'ams1117', tab: 'board', explode: 0, shield: false, flow: 'power', labels: true,
      text: 'A linear regulator burns the difference as heat: P = (5 − 3.3) × I. That is why it can feel warm and why feeding 12 V into VIN is a bad idea.',
      hi: 'Extra voltage garmi ban jata hai. Isliye VIN par 12 V mat do.' },
    { title: 'USB ↔ serial translation', focus: 'cp2102', tab: 'board', explode: 0, shield: false, flow: 'usb', labels: true,
      text: 'The ESP32 has no USB hardware. The CP2102 converts USB data into UART (TX/RX on GPIO1/GPIO3). That is how your code is uploaded and how Serial.print() reaches the monitor.',
      hi: 'CP2102 = translator. PC ka USB ↔ ESP32 ka UART.' },
    { title: 'Auto-reset and the buttons', focus: 'q_dtr', tab: 'board', explode: 0, shield: false, flow: null, labels: true,
      text: 'Two transistors let the PC press "BOOT" and "EN" for you. EN restarts the chip; BOOT (GPIO0 = LOW at reset) puts it into download mode. If upload fails with "Connecting…", do the buttons by hand.',
      hi: 'Upload na ho to: BOOT dabao → EN dabao-chhodo → BOOT tab tak dabaye raho jab tak "Writing" na dikhe.' },
    { title: 'Pinout — 30 pins', focus: 'overview', tab: 'pinout', explode: 0, shield: false, flow: null, labels: false,
      text: 'Open a group on the left (Beginner-safe, Power, Analog, Touch, Communication, Special) to light up its pins on the board. The colour bar on each pin shows how safe it is to use. Strapping pins (12, 5, 2, 15) and input-only pins (34, 35, 36, 39) are the common traps.',
      hi: 'Left se koi group kholo aur dekho kaunse pin kis kaam ke hain. Hare bar wale pins sabse safe hain. GPIO 6–11 kabhi use mat karo (flash).' },
    { title: 'The PCB is a sandwich', focus: 'overview', tab: 'board', explode: 1, shield: false, flow: null, labels: false,
      text: 'Seven layers from bottom to top: bottom copper, FR-4 core, top copper traces, solder mask + silkscreen, SMD parts, RF module, pin headers. Click any layer to read about it.',
      hi: 'Board ek sandwich hai. Har layer ka alag kaam hai — click karke dekho.' },
    { title: 'Open the RF shield', focus: 'esp32', tab: 'board', explode: 0, shield: true, flow: null, labels: true,
      text: 'Lift the metal can and you find the ESP32 chip, a 4 MB flash memory chip and a 40 MHz crystal. Drag any part away to look closer — double-click to put it back.',
      hi: 'Dhakkan hataya to andar chip, flash aur crystal dikhte hain. Kisi bhi part ko drag karke dekho!' },
    { title: 'Antenna and Wi-Fi', focus: 'antenna', tab: 'board', explode: 0, shield: false, flow: 'wifi', labels: true,
      text: 'The meandering copper trace is the antenna. No metal should be near it. Your Wi-Fi packets leave from here as 2.4 GHz waves.',
      hi: 'Ye tedhi copper ki line hi antenna hai. Iske paas metal mat rakho.' },
    { title: 'Inside the ESP32 SoC', focus: 'overview', tab: 'soc', explode: 0, shield: true, flow: null, labels: false,
      text: 'Two CPU cores, ROM, SRAM, Wi-Fi and Bluetooth hardware, DMA and many peripherals all share buses on one silicon die. Click any block to learn what it does.',
      hi: 'Chip ke andar ka naksha: 2 CPU, memory, radio aur peripherals.' },
    { title: 'Your code in flash', focus: 'flash', tab: 'board', explode: 0, shield: true, flow: null, labels: true,
      text: 'The firmware, Wi-Fi credentials and this website are stored in flash. The ROM bootloader loads the second-stage bootloader (0x1000), reads the partition table (0x8000), and starts app0.',
      hi: 'Program + website flash me hi rehte hain. Bijli band → bhi yaad rehta hai.' },
    { title: 'Live — control your ESP32', focus: 'overview', tab: 'live', explode: 0, shield: false, flow: null, labels: true,
      text: 'The Live tab talks to the real board: memory, Wi-Fi signal, temperature, potentiometer on GPIO34. Press the real BOOT button and watch the 3D BOOT button move. Toggle the LED from the page.',
      hi: 'Ab asli ESP32 se baat karo: LED chalu/band karo aur BOOT button dabakar dekho.' }
  ];

})();
