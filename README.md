# Kenapa Bulan Ngikutin Kita (Stickman Studio)

Film sains vertikal 720x1280, 30fps, 46,5 detik (1395 frame), VO Puck Indonesia
(`public/voice.wav`, 45,3 dtk) + musik pad pelan (`public/bed.wav`).
Caption per kalimat di `src/captions.ts`, timing dari jeda VO (silencedetect).
Adegan: naik motor malam jalan desa, bulan besar ngikutin, belok/berhenti,
diagram jarak bumi-bulan 384.000 km = keliling bumi 9x, parallax
pohon cepat / rumah lambat / gunung diam / bulan nempel, penutup pulang.

Gaya mengikuti penangkal petir (kartun 2,5D, caption tengah agak bawah,
watermark ruang kertas), tapi dibangun ringan (SVG/DOM, tanpa three.js)
supaya render cepat di GitHub Actions.

## Render di GitHub Actions (cara utama)
1. Push folder ini ke repo GitHub (repo publik = menit Actions gratis).
2. Buka tab **Actions** > **Render Bulan Ngikutin** > **Run workflow**
   (atau push perubahan di `src/`/`public/`).
3. 8 job matrix render paralel, masing-masing ±174 frame:
   0-173, 174-347, 348-522, 523-696, 697-870, 871-1045, 1046-1219, 1220-1394.
4. Job `merge` menggabung chunk (ffmpeg concat) + loudnorm -14 LUFS.
5. Unduh artifact **bulan-ngikutin-final** (`bulan-ngikutin.mp4`).

## Render lokal (kalau perlu)
```bash
npm install
npm run preview   # 360x640
npm run render    # 720x1280 full, out/bulan-ngikutin.mp4
npm run still     # satu frame cek
```
