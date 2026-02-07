const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const next = require('next');
const { spawn } = require('child_process');
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const { fetchMatchScore } = require('./services/scraper');

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const port = 3000;
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    const server = express();
    const httpServer = http.createServer(server);
    const io = new Server(httpServer, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST']
        }
    });

    // Serve Services
    server.use(express.json());

    // API Routes (Server-side logic)
    server.post('/api/score/fetch', async (req, res) => {
        const { url } = req.body;
        if (!url) return res.status(400).json({ error: 'URL is required' });

        const data = await fetchMatchScore(url);
        if (!data) return res.status(500).json({ error: 'Failed to fetch score' });
        res.json(data);
    });

    // Handle Next.js requests
    server.use(async (req, res) => {
        try {
            await handle(req, res);
        } catch (err) {
            console.error('Error occurred handling', req.url, err);
            res.statusCode = 500;
            res.end('Internal Server Error');
        }
    });

    // Socket.io Logic
    const roomState = {};

    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);
        let ffmpegProcess = null;

        socket.on('join-room', (roomId, role) => {
            socket.join(roomId);
            if (!roomState[roomId]) roomState[roomId] = {};
            roomState[roomId][socket.id] = role;
            socket.to(roomId).emit('user-connected', { userId: socket.id, role });

            const existingUsers = Object.entries(roomState[roomId])
                .filter(([id]) => id !== socket.id)
                .map(([id, r]) => ({ userId: id, role: r }));
            socket.emit('all-users', existingUsers);
        });

        socket.on('offer', (data) => io.to(data.target).emit('offer', data));
        socket.on('answer', (data) => io.to(data.target).emit('answer', data));
        socket.on('ice-candidate', (data) => io.to(data.target).emit('ice-candidate', data));

        socket.on('start-stream', ({ rtmpUrl }) => {
            if (ffmpegProcess) return;
            console.log(`Starting Stream to: ${rtmpUrl}`);
            const options = [
                '-i', '-', '-c:v', 'libx264', '-preset', 'ultrafast', '-tune', 'zerolatency',
                '-max_muxing_queue_size', '1000', '-bufsize', '5000', '-r', '30', '-g', '60',
                '-keyint_min', '60', '-x264opts', 'keyint=60:min-keyint=60:scenecut=-1',
                '-flvflags', 'no_duration_filesize', '-f', 'flv', rtmpUrl
            ];
            ffmpegProcess = spawn(ffmpegPath, options);
            ffmpegProcess.stdin.on('error', (e) => console.log('FFmpeg stdin error', e));
            ffmpegProcess.on('close', (code) => { console.log(`ffmpeg exited ${code}`); ffmpegProcess = null; });
        });

        socket.on('binary-stream', (data) => {
            if (ffmpegProcess && ffmpegProcess.stdin.writable) ffmpegProcess.stdin.write(data);
        });

        socket.on('stop-stream', () => {
            if (ffmpegProcess) {
                ffmpegProcess.stdin.end();
                ffmpegProcess.kill('SIGINT');
                ffmpegProcess = null;
            }
        });

        socket.on('disconnect', () => {
            if (ffmpegProcess) ffmpegProcess.kill('SIGINT');
            for (const roomId in roomState) {
                if (roomState[roomId][socket.id]) {
                    delete roomState[roomId][socket.id];
                    io.to(roomId).emit('user-disconnected', socket.id);
                }
            }
        });
    });

    httpServer.listen(port, (err) => {
        if (err) throw err;
        console.log(`> Ready on http://${hostname}:${port}`);
    });
});
