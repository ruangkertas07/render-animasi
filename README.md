# Kenapa Bulan Ngikutin Kita — v2 (render GitHub)

Film stickman 3D engine penangkal petir (three.js + react-three-fiber + Remotion),
720x1280, 30fps, 2074 frame / 69,13 detik, VO Puck santai 68,23 detik.

Render: tab **Actions > Render Bulan v2 > Run workflow**. Workflow me-render
8 chunk paralel (matrix), lalu job merge menggabungkan + mux VO + loudnorm
-14 LUFS. Hasil di artifact **bulan-v2-final**.

Audio dan font disimpan base64 di `assets/` (snapshot push hanya teks UTF-8),
workflow men-decode-nya ke `public/bulan/` sebelum render.
