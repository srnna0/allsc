# 🎵 Music Sync Player

Aplikasi untuk mendengarkan musik bersama-sama dengan teman menggunakan earphone masing-masing!

## Fitur

- 🎧 **Sinkronisasi Real-time**: Semua listener mendengarkan musik yang sama pada waktu yang sama
- 🔍 **Search YouTube**: Cari lagu dari YouTube langsung
- ▶️ **Playback Control**: Play, Pause, Stop, dan Volume control
- 📋 **Playlist**: Admin bisa membuat playlist
- 🌐 **Multi-user**: Banyak orang bisa dengar di earphone mereka masing-masing

## Requirements

- Node.js (v14 atau lebih baru)
- YouTube API Key (gratis dari Google Cloud)
- npm atau yarn

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Buat File `.env`

Buat file `.env` di root folder dengan isi:

```env
YOUTUBE_API_KEY=your_youtube_api_key_here
PORT=3000
NODE_ENV=development
```

### 3. Jalankan Server

```bash
npm start
```

Server akan berjalan di `http://localhost:3000`

## Cara Pakai

### Admin/DJ

1. Buka `http://localhost:3000/admin.html`
2. Cari lagu di search box
3. Klik lagu untuk memilih
4. Tekan Play untuk mulai
5. Kontrol musik dengan tombol yang tersedia

### Listener/Teman-teman

1. Buka `http://localhost:3000/listener.html` (atau akses dari link yang admin berikan)
2. Pasang earphone
3. Dengarkan musik yang admin play
4. Adjust volume sesuai keinginan

## Cara Bikin YouTube API Key

1. Buka https://console.cloud.google.com/
2. Login dengan akun Google
3. Create New Project
4. Cari "YouTube Data API v3"
5. Click "Enable"
6. Create API Key
7. Copy key ke file `.env`

## Architecture

```
Server (Node.js + Express + WebSocket)
    |
    ├── Admin Client (HTML + JavaScript)
    |
    ├── Listener Client 1 (HTML + JavaScript)
    |
    ├── Listener Client 2 (HTML + JavaScript)
    |
    └── Listener Client 3 (HTML + JavaScript)
```

## Tech Stack

- **Backend**: Node.js, Express, WebSocket (ws)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **API**: YouTube Data API v3
- **Real-time Communication**: WebSocket

## File Structure

```
allsc/
├── server.js              # Backend server
├── package.json          # Dependencies
├── .env.example          # Template environment
├── .gitignore            # Git ignore rules
├── README.md             # Documentation
└── public/
    ├── index.html        # Home page
    ├── admin.html        # Admin/DJ panel
    └── listener.html     # Listener page
```

## Troubleshooting

### WebSocket Connection Error
- Pastikan server sudah running
- Cek port 3000 tidak terpakai aplikasi lain
- Coba refresh page

### YouTube Search Not Working
- Verify YouTube API Key sudah di `.env`
- Check API quota di Google Cloud Console
- Pastikan API sudah di-enable

### Music Not Syncing
- Pastikan semua browser di network yang sama
- Cek WebSocket connection status
- Refresh listener page

## Future Improvements

- [ ] User authentication
- [ ] Persistent playlist storage
- [ ] Music history
- [ ] User preferences
- [ ] Mobile app version
- [ ] Support untuk Spotify API

## License

MIT
