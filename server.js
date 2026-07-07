const express = require('express');
const WebSocket = require('ws');
const http = require('http');
const dotenv = require('dotenv');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

dotenv.config();

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Store player state
let playerState = {
  isPlaying: false,
  currentVideoId: null,
  currentTime: 0,
  videoDuration: 0,
  videoTitle: '',
  videoThumbnail: '',
  playlist: [],
  currentIndex: 0
};

// Store connected clients
const clients = new Set();
let adminClient = null;

// WebSocket connection
wss.on('connection', (ws) => {
  console.log('Client connected');
  clients.add(ws);

  // Send current state to new client
  ws.send(JSON.stringify({
    type: 'state-update',
    data: playerState
  }));

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      handleMessage(data, ws);
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
    clients.delete(ws);
    if (adminClient === ws) {
      adminClient = null;
    }
  });
});

function handleMessage(data, ws) {
  switch (data.type) {
    case 'register-admin':
      adminClient = ws;
      ws.send(JSON.stringify({ type: 'admin-registered' }));
      break;

    case 'play':
      playerState.isPlaying = true;
      playerState.currentVideoId = data.videoId;
      playerState.videoTitle = data.title;
      playerState.videoThumbnail = data.thumbnail;
      playerState.currentTime = data.startTime || 0;
      playerState.videoDuration = data.duration || 0;
      broadcastToAll({
        type: 'play',
        videoId: data.videoId,
        title: data.title,
        thumbnail: data.thumbnail,
        startTime: data.startTime || 0,
        duration: data.duration || 0
      });
      break;

    case 'pause':
      playerState.isPlaying = false;
      playerState.currentTime = data.currentTime || 0;
      broadcastToAll({
        type: 'pause',
        currentTime: data.currentTime || 0
      });
      break;

    case 'resume':
      playerState.isPlaying = true;
      playerState.currentTime = data.currentTime || 0;
      broadcastToAll({
        type: 'resume',
        currentTime: data.currentTime || 0
      });
      break;

    case 'seek':
      playerState.currentTime = data.currentTime;
      broadcastToAll({
        type: 'seek',
        currentTime: data.currentTime
      });
      break;

    case 'volume':
      broadcastToAll({
        type: 'volume',
        volume: data.volume
      });
      break;

    case 'add-to-playlist':
      playerState.playlist.push({
        videoId: data.videoId,
        title: data.title,
        thumbnail: data.thumbnail,
        duration: data.duration
      });
      broadcastToAll({
        type: 'playlist-update',
        playlist: playerState.playlist
      });
      break;

    case 'next':
      if (playerState.currentIndex < playerState.playlist.length - 1) {
        playerState.currentIndex++;
        const nextVideo = playerState.playlist[playerState.currentIndex];
        handleMessage({
          type: 'play',
          videoId: nextVideo.videoId,
          title: nextVideo.title,
          thumbnail: nextVideo.thumbnail,
          duration: nextVideo.duration
        }, ws);
      }
      break;

    case 'previous':
      if (playerState.currentIndex > 0) {
        playerState.currentIndex--;
        const prevVideo = playerState.playlist[playerState.currentIndex];
        handleMessage({
          type: 'play',
          videoId: prevVideo.videoId,
          title: prevVideo.title,
          thumbnail: prevVideo.thumbnail,
          duration: prevVideo.duration
        }, ws);
      }
      break;
  }
}

function broadcastToAll(message) {
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(message));
    }
  });
}

// API Routes
app.get('/api/search', async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.status(400).json({ error: 'Query required' });
    }

    const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: {
        part: 'snippet',
        q: query,
        type: 'video',
        maxResults: 10,
        key: YOUTUBE_API_KEY
      }
    });

    const results = response.data.items.map((item) => ({
      videoId: item.id.videoId,
      title: item.snippet.title,
      thumbnail: item.snippet.thumbnails.medium.url,
      channelTitle: item.snippet.channelTitle
    }));

    res.json(results);
  } catch (error) {
    console.error('Search error:', error.message);
    res.status(500).json({ error: 'Search failed' });
  }
});

app.get('/api/video/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params;

    const response = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
      params: {
        part: 'contentDetails,snippet',
        id: videoId,
        key: YOUTUBE_API_KEY
      }
    });

    if (response.data.items.length === 0) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const item = response.data.items[0];
    const duration = parseDuration(item.contentDetails.duration);

    res.json({
      videoId: item.id,
      title: item.snippet.title,
      thumbnail: item.snippet.thumbnails.medium.url,
      duration: duration,
      channelTitle: item.snippet.channelTitle
    });
  } catch (error) {
    console.error('Video fetch error:', error.message);
    res.status(500).json({ error: 'Failed to fetch video' });
  }
});

function parseDuration(duration) {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  const hours = parseInt(match[1]) || 0;
  const minutes = parseInt(match[2]) || 0;
  const seconds = parseInt(match[3]) || 0;
  return hours * 3600 + minutes * 60 + seconds;
}

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

server.listen(PORT, () => {
  console.log(`🎵 Music Sync Server running on http://localhost:${PORT}`);
  console.log(`Admin: http://localhost:${PORT}/admin.html`);
  console.log(`Listener: http://localhost:${PORT}/listener.html`);
});
