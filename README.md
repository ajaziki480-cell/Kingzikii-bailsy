# Kingzikii/balisy

WhatsApp pairing bot pribadi menggunakan Baileys dari repository GitHub WhiskeySockets.

## Persyaratan
- Node.js 20+
- npm dan Git
- Akun WhatsApp milik sendiri

## Instalasi
1. Isi `config.json` pada `phoneNumber` dengan nomor internasional, hanya angka. Contoh `62812xxxxxxxx`.
2. Jalankan:
   ```bash
   npm install
   npm start
   ```
3. Masukkan kode pairing di WhatsApp melalui **Perangkat tertaut > Tautkan perangkat > Tautkan dengan nomor telepon**.
4. Kirim `/menu` atau `/ping` ke chat bot.

## Dependency Baileys
`package.json` memasang Baileys langsung dari `github:WhiskeySockets/Baileys`. Ini mengikuti kode terbaru pada branch default dan dapat berubah. Untuk build yang lebih konsisten, gunakan versi rilis yang telah diuji.

## Keamanan
- Jangan bagikan pairing code atau folder `session/`.
- Jangan unggah session ke GitHub; folder tersebut sudah masuk `.gitignore`.
- Gunakan hanya pada akun sendiri. Hindari spam dan pesan massal tanpa izin.
- Baileys merupakan library komunitas, bukan produk resmi WhatsApp.
