# KETIK — Game Mengetik Interaktif 2.5D

**KETIK** adalah game latihan mengetik interaktif 2.5D berbasis web yang dibangun dengan **TypeScript**, **HTML5 Canvas**, dan **Vite**. Dilengkapi visualisasi keyboard mekanikal 60% dengan lampu RGB, simulasi suara *switch* mekanikal, panduan posisi jari, serta berbagai mode permainan dalam Bahasa Indonesia.

![KETIK Preview](docs/screenshots/preview.png)

## Fitur Utama

- **4 Mode Permainan**
  - **Petualangan** — Progresi bertahap dengan tantangan kata dan hadiah bintang.
  - **15 Level (Bahasa Indonesia)** — Tingkat kesulitan meningkat dengan indikator gravitasi, WPM, dan akurasi.
  - **Kalimat** — Latihan mengetik kalimat utuh melalui pita teks interaktif.
  - **Kecepatan (30d / 60d)** — Uji kecepatan mengetik dengan timer dan pemantau WPM *real-time*.
- **Keyboard 60% Studio & RGB** — Pilih suara *switch* mekanikal, mode lampu RGB, kecerahan, dan kecepatan animasi secara langsung.
- **Panduan Warna Jari (`JARI ON/OFF`)** — Indikator visual pada tombol keyboard untuk melatih *touch typing* dengan 10 jari.
- **Koleksi Pet & Bintang** — Kumpulkan bintang dari mode Petualangan & Level untuk membuka karakter pet pendamping.
- **Efek Visual & Audio** — Sistem partikel dinamis, opsi *FX Full / Reduced*, efek suara Web Audio, serta monitor FPS & *frame-time*.

## Tech Stack

- **Bahasa**: TypeScript
- **Bundler / Dev Server**: Vite
- **Rendering**: HTML5 Canvas 2D & CSS3
- **Audio**: Web Audio API

## Cara Menjalankan

```bash
# 1. Install dependensi
npm install

# 2. Jalankan development server
npm run dev

# 3. Build untuk produksi
npm run build

# 4. Preview hasil build
npm run preview
```

## Struktur Proyek

```text
web-game-keyboard/
├── index.html            # Entry point HTML & struktur HUD/overlay
├── src/
│   ├── main.ts           # Inisialisasi aplikasi
│   ├── game.ts           # Loop utama & state permainan
│   ├── adventure.ts      # Logika mode petualangan
│   ├── keyboard.ts       # Rendering keyboard 60% RGB interaktif
│   ├── fingerGuide.ts    # Panduan warna jari
│   ├── wordStage.ts      # Pengelolaan kata & panggung visual
│   ├── words.ts          # Bank kata Bahasa Indonesia
│   ├── particles.ts      # Sistem efek partikel
│   ├── pet.ts            # Sistem koleksi & animasi pet
│   ├── audio.ts          # Sintesis suara switch mekanikal & SFX
│   └── style.css         # Styling HUD, overlay, dan responsivitas
├── tsconfig.json
├── vite.config.ts
└── package.json
```
