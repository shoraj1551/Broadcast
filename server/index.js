const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { spawn } = require('child_process');
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const { fetchMatchScore } = require('./services/scraper');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/score/fetch', async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    const data = await fetchMatchScore(url);
    if (!data) return res.status(500).json({ error: 'Failed to fetch score' });

    // Broadcast update to all clients (optional, or just return to director)
    // io.emit('score-update', data); 

    res.json(data);
});

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

const roomState = {}; // { roomId: { [socketId]: role } }

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // RTMP Stream process (per socket)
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
        console.log(`User ${socket.id} (${role}) joined ${roomId}`);
    });

    // WebRTC Signaling
    socket.on('offer', (data) => io.to(data.target).emit('offer', data));
    socket.on('answer', (data) => io.to(data.target).emit('answer', data));
    socket.on('ice-candidate', (data) => io.to(data.target).emit('ice-candidate', data));

    // START STREAMING
    socket.on('start-stream', ({ rtmpUrl, rtmpUrls }) => {
        if (ffmpegProcess) {
            console.log('Stream already running for this user');
            return;
        }

        const destinations = rtmpUrls && rtmpUrls.length > 0 ? rtmpUrls : [rtmpUrl];
        console.log(`Starting Multistream to: ${destinations.join(', ')}`);

        // Base input options
        let options = [
            '-i', '-',
            '-c:v', 'libx264',
            '-preset', 'ultrafast',
            '-tune', 'zerolatency',
            '-max_muxing_queue_size', '1000',
            '-bufsize', '5000',
            '-r', '30',
            '-g', '60',
            '-keyint_min', '60',
            '-x264opts', 'keyint=60:min-keyint=60:scenecut=-1'
        ];

        // Output to multiple destinations
        destinations.forEach(url => {
            options.push('-f', 'flv', url);
        });

        ffmpegProcess = spawn(ffmpegPath, options);

        ffmpegProcess.stdout.on('data', (data) => {
            // console.log(`ffmpeg stdout: ${data}`);
        });

        ffmpegProcess.stderr.on('data', (data) => {
            console.log(`ffmpeg stderr: ${data}`);
        });

        ffmpegProcess.on('close', (code) => {
            console.log(`ffmpeg process exited with code ${code}`);
            ffmpegProcess = null;
        });
    });

    // RECEIVE BINARY VIDEO DATA
    socket.on('binary-stream', (data) => {
        if (ffmpegProcess && ffmpegProcess.stdin.writable) {
            ffmpegProcess.stdin.write(data);
        }
    });

    // STOP STREAMING
    socket.on('stop-stream', () => {
        if (ffmpegProcess) {
            console.log('Stopping Stream');
            ffmpegProcess.stdin.end();
            ffmpegProcess.kill('SIGINT');
            ffmpegProcess = null;
        }
    });

    socket.on('disconnect', () => {
        if (ffmpegProcess) {
            ffmpegProcess.kill('SIGINT');
        }
        for (const roomId in roomState) {
            if (roomState[roomId][socket.id]) {
                delete roomState[roomId][socket.id];
                io.to(roomId).emit('user-disconnected', socket.id);
            }
        }
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
