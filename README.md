# Cricket Broadcast App (v0.1)

Turning smartphones into a professional cricket broadcasting setup.
**Codebase Version**: 0.1 (Alpha)

## Features

- **Multi-Camera Streaming**: Connect multiple phones via WebRTC.
- **Director Dashboard**: Mix feeds, control overlays, and stream to YouTube.
- **Score Overlay**: Manual scoring or CricHeroes integration (Preview).
- **Ad Overlay**: Monetize streams with banner ads (Position, Size, Opacity controls).
- **Instant Replay**: Capture and replay moments with seek, zoom, and slow-mo.
- **Audio Mixer**: Control volume and mute for each camera source.
- **Sandbox Mode**: Test your setup without creating a real match.

## Tech Stack

- **Frontend**: Next.js 14, TailwindCSS, Shadcn UI
- **Backend**: Node.js, Socket.io, Express
- **Video**: WebRTC (Simple-Peer), HTML5 Canvas, FFmpeg (Server-side)

## Prerequisites

- Node.js (v18+)
- FFmpeg installed and in system PATH (for streaming to YouTube)

## Installation

1. Clone the repo:

    ```bash
    git clone <repo-url>
    cd Broadcast
    ```

2. Install dependencies:

    ```bash
    # Install Web dependencies
    cd web
    npm install

    # Install Server dependencies
    cd ../server
    npm install
    ```

## Running the App

1. **Start the Signaling/RTMP Server**:

    ```bash
    cd server
    npm run dev
    # Runs on localhost:5000
    ```

2. **Start the Frontend**:

    ```bash
    cd web
    npm run dev
    # Runs on localhost:3000
    ```

3. **Access**:
    - **Director**: [http://localhost:3000/director](http://localhost:3000/director)
    - **Camera**: [http://localhost:3000](http://localhost:3000) (Click "Connect Camera")
    - **Sandbox**: [http://localhost:3000/director?matchId=sandbox-test](http://localhost:3000/director?matchId=sandbox-test)

## Roadmap v0.2

- [ ] User Authentication
- [ ] Multiple Director Sessions
- [ ] Cloud Deployment (AWS/Vercel)
- [ ] Advanced replays with slow-motion smoothing
