'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
// @ts-ignore
import SimplePeer from 'simple-peer';
import ScoreControls from '@/components/ScoreControls';
import ScoreOverlay from '@/components/ScoreOverlay';
import ReplayModal from '@/components/ReplayModal';
import ConnectModal from '@/components/ConnectModal';
import clsx from 'clsx';
import { Maximize2, Radio, Rewind, Plus, Users, Share2, AlertTriangle } from 'lucide-react';
import { useScoreStore } from '@/store/useScoreStore';
import { drawScoreOverlay, drawAdOverlay, AdPosition } from '@/components/CanvasRenderer';
import { v4 as uuidv4 } from 'uuid';

const getSocketUrl = () => {
    if (typeof window !== 'undefined') {
        return `${window.location.protocol}//${window.location.hostname}:5000`;
    }
    return 'http://localhost:5000';
};

interface PeerState {
    peer: SimplePeer.Instance;
    stream?: MediaStream;
    gainNode?: GainNode;
}

function DirectorContent() {
    const searchParams = useSearchParams();
    const forcedMatchId = searchParams.get('matchId');

    const [peers, setPeers] = useState<{ [id: string]: PeerState }>({});
    const [socket, setSocket] = useState<Socket | null>(null);
    const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const [rtmpUrl, setRtmpUrl] = useState('rtmp://a.rtmp.youtube.com/live2/YOUR_KEY_HERE');

    // Unique Match ID: Use URL param if exists, else generate new
    const [matchId, setMatchId] = useState<string>('');

    useEffect(() => {
        if (forcedMatchId) {
            setMatchId(forcedMatchId);
        } else {
            setMatchId(`match-${uuidv4().slice(0, 8)}`);
        }
    }, [forcedMatchId]);

    // UI State
    const [cameraNames, setCameraNames] = useState<{ [id: string]: string }>({});
    const [editingName, setEditingName] = useState<string | null>(null);
    const [showReplay, setShowReplay] = useState(false);
    const [showConnect, setShowConnect] = useState(false);

    // Replay Data
    const [replayUrl, setReplayUrl] = useState<string>('');
    const replayChunksRef = useRef<Blob[]>([]);

    const peersRef = useRef<{ [id: string]: PeerState }>({});
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const replayRecorderRef = useRef<MediaRecorder | null>(null);
    const scoreState = useScoreStore();

    // Ad Overlay State
    const [adUrl, setAdUrl] = useState<string>('https://placehold.co/400x80/orange/white?text=SPONSOR+BANNER');
    const [showAd, setShowAd] = useState(false);
    const [adPosition, setAdPosition] = useState<AdPosition>('bottom-center');
    const [adSize, setAdSize] = useState<number>(15); // Percentage
    const [adOpacity, setAdOpacity] = useState<number>(100); // Percentage
    const [showAdSettings, setShowAdSettings] = useState(false);
    const adImageRef = useRef<HTMLImageElement | null>(null);

    // Load Ad Image
    useEffect(() => {
        if (!adUrl) {
            adImageRef.current = null;
            return;
        }
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = adUrl;
        img.onload = () => { adImageRef.current = img; };
    }, [adUrl]);

    // Audio Mixer State
    const audioContextRef = useRef<AudioContext | null>(null);
    const destinationRef = useRef<MediaStreamAudioDestinationNode | null>(null);
    const [volumes, setVolumes] = useState<{ [id: string]: number }>({}); // 0 to 1
    const [muted, setMuted] = useState<{ [id: string]: boolean }>({}); // muted state

    // Initialize Audio Context
    useEffect(() => {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContext();
        const dest = ctx.createMediaStreamDestination();
        audioContextRef.current = ctx;
        destinationRef.current = dest;
        return () => { ctx.close(); };
    }, []);

    // Helper to create peer
    const createPeer = (targetId: string, socket: Socket, initiator: boolean) => {
        const peer = new SimplePeer({ initiator, trickle: false });
        peer.on('signal', (signal: any) => socket.emit('offer', { target: targetId, caller: socket.id, signal }));
        peer.on('stream', (stream: MediaStream) => {
            // Audio Mixing Logic
            let gainNode: GainNode | undefined;
            if (audioContextRef.current && destinationRef.current && stream.getAudioTracks().length > 0) {
                const source = audioContextRef.current.createMediaStreamSource(stream);
                gainNode = audioContextRef.current.createGain();
                gainNode.gain.value = 1; // Default volume
                source.connect(gainNode);
                gainNode.connect(destinationRef.current);
                setVolumes(prev => ({ ...prev, [targetId]: 1 }));
            }

            peersRef.current = { ...peersRef.current, [targetId]: { peer, stream, gainNode } };
            setPeers({ ...peersRef.current });
            if (!selectedCameraId) setSelectedCameraId(targetId);
        });
        peersRef.current[targetId] = { peer };
    };

    // Socket Setup
    useEffect(() => {
        if (!matchId) return; // Wait for matchId

        const newSocket = io(getSocketUrl());
        setSocket(newSocket);

        newSocket.on('connect', () => newSocket.emit('join-room', matchId, 'director'));

        newSocket.on('all-users', (users) => {
            users.forEach((u: any) => {
                if (u.role === 'camera') createPeer(u.userId, newSocket, true);
            });
        });

        newSocket.on('user-connected', ({ userId, role }) => {
            if (role === 'camera') createPeer(userId, newSocket, true);
        });

        newSocket.on('answer', (data) => peersRef.current[data.caller]?.peer.signal(data.signal));

        newSocket.on('user-disconnected', (userId) => {
            if (peersRef.current[userId]) {
                // Cleanup Audio Nodes
                if (peersRef.current[userId].gainNode) {
                    peersRef.current[userId].gainNode.disconnect();
                }

                peersRef.current[userId].peer.destroy();
                const newPeers = { ...peersRef.current };
                delete newPeers[userId];
                peersRef.current = newPeers;
                setPeers(newPeers);

                // Remove volume/mute state
                setVolumes(prev => { const n = { ...prev }; delete n[userId]; return n; });
                setMuted(prev => { const n = { ...prev }; delete n[userId]; return n; });

                if (selectedCameraId === userId) setSelectedCameraId(null);
            }
        });

        return () => {
            newSocket.disconnect();
            Object.values(peersRef.current).forEach(p => p.peer.destroy());
        };
    }, [matchId]);

    // Canvas Loop & Replay Recorder Loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const stream = canvas.captureStream(30);
        const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=h264' });

        recorder.ondataavailable = (e) => {
            if (e.data.size > 0) {
                replayChunksRef.current.push(e.data);
                if (replayChunksRef.current.length > 20) { // Keep last ~20 seconds
                    replayChunksRef.current.shift();
                }
            }
        };
        recorder.start(1000); // 1 second chunks
        replayRecorderRef.current = recorder;

        let animationFrameId: number;

        const render = () => {
            let videoDrawn = false;
            // Draw Program Video
            if (selectedCameraId && peersRef.current[selectedCameraId]?.stream) {
                const vid = document.getElementById('program-video-element') as HTMLVideoElement;
                if (vid && !vid.paused && !vid.ended) {
                    ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
                    videoDrawn = true;
                }
            }

            if (!videoDrawn) {
                ctx.fillStyle = '#000';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = '#333';
                ctx.font = '30px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('NO SIGNAL', canvas.width / 2, canvas.height / 2);
            }

            if (showAd) {
                drawAdOverlay(ctx, canvas.width, canvas.height, adImageRef.current, adPosition, adSize / 100, adOpacity / 100);
            }

            drawScoreOverlay(ctx, canvas.width, canvas.height, scoreState);
            animationFrameId = requestAnimationFrame(render);
        };
        render();

        return () => {
            cancelAnimationFrame(animationFrameId);
            recorder.stop();
        };
    }, [selectedCameraId, scoreState, showAd, adPosition, adSize, adOpacity]);

    const captureReplay = () => {
        if (replayChunksRef.current.length === 0) return;

        const blob = new Blob(replayChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setReplayUrl(url);
        setShowReplay(true);
    };

    const startStreaming = () => {
        if (!socket || !canvasRef.current) return;

        if (isStreaming) {
            socket.emit('stop-stream');
            mediaRecorderRef.current?.stop();
            setIsStreaming(false);
            return;
        }

        if (audioContextRef.current?.state === 'suspended') audioContextRef.current.resume();

        socket.emit('start-stream', { rtmpUrl });

        // Combine Video (Canvas) + Audio (Mixer Destination)
        const videoStream = canvasRef.current.captureStream(30);
        const audioStream = destinationRef.current!.stream;

        const combinedStream = new MediaStream([
            ...videoStream.getVideoTracks(),
            ...audioStream.getAudioTracks()
        ]);

        const mediaRecorder = new MediaRecorder(combinedStream, {
            mimeType: 'video/webm;codecs=h264',
            videoBitsPerSecond: 3000000
        });

        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) socket.emit('binary-stream', e.data);
        };

        mediaRecorder.start(100);
        mediaRecorderRef.current = mediaRecorder;
        setIsStreaming(true);
    };

    const programStream = selectedCameraId ? peers[selectedCameraId]?.stream : null;
    const isSandbox = matchId === 'sandbox-test';

    return (
        <div className="flex flex-col h-screen bg-gray-900 text-white overflow-hidden">
            <video id="program-video-element" ref={(el) => { if (el && programStream) el.srcObject = programStream }} autoPlay muted className="hidden" />
            <canvas ref={canvasRef} width={1280} height={720} className="hidden" />

            {showReplay && (
                <ReplayModal
                    videoUrl={replayUrl}
                    onClose={() => { setShowReplay(false); URL.revokeObjectURL(replayUrl); }}
                />
            )}

            {showConnect && <ConnectModal matchId={matchId} onClose={() => setShowConnect(false)} />}

            {/* Sandbox Banner */}
            {isSandbox && (
                <div className="bg-yellow-600 text-black font-bold text-center text-xs py-0.5 tracking-widest uppercase">
                    ⚠ Sandbox Mode (Match ID: sandbox-test) ⚠
                </div>
            )}

            <header className="px-4 py-2 border-b border-gray-700 bg-black/50 flex justify-between items-center h-14">
                <div className="flex items-center gap-4">
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        Broadcast Director
                    </h1>
                    <div className="flex items-center gap-2 px-3 py-1 bg-gray-800 rounded-full border border-gray-700">
                        <Users className="w-4 h-4 text-green-400" />
                        <span className="text-xs font-mono">{Object.keys(peers).length} Cams</span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setShowConnect(true)}
                        className="flex items-center gap-2 px-4 py-1.5 rounded-full font-bold text-sm bg-blue-600 hover:bg-blue-700 transition-all"
                    >
                        <Plus className="w-4 h-4" />
                        Add Camera
                    </button>

                    <button
                        onClick={captureReplay}
                        className="flex items-center gap-2 px-4 py-1.5 rounded-full font-bold text-sm bg-yellow-600 hover:bg-yellow-700 transition-all"
                    >
                        <Rewind className="w-4 h-4" />
                        REPLAY
                    </button>

                    <div className="h-6 w-px bg-gray-700 mx-2" />

                    <input
                        type="text"
                        value={rtmpUrl}
                        onChange={(e) => setRtmpUrl(e.target.value)}
                        placeholder="rtmp://youtube..."
                        className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs w-64 text-gray-400 focus:text-white"
                    />

                    <div className="h-6 w-px bg-gray-700 mx-2" />

                    {/* Ad Controls */}
                    <div className="flex items-center gap-2 relative">
                        <div className="flex flex-col">
                            <input
                                type="text"
                                value={adUrl}
                                onChange={(e) => setAdUrl(e.target.value)}
                                placeholder="Ad Image URL"
                                className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs w-32 text-gray-400 focus:text-white mb-1"
                            />
                            <div className="flex gap-1">
                                <button
                                    onClick={() => setShowAd(!showAd)}
                                    className={clsx(
                                        "px-2 py-0.5 text-[10px] font-bold rounded shutdown-btn transition-colors flex-1",
                                        showAd ? "bg-orange-500 text-white" : "bg-gray-700 text-gray-400"
                                    )}
                                >
                                    {showAd ? 'HIDE' : 'SHOW'}
                                </button>
                                <button
                                    onClick={() => setShowAdSettings(!showAdSettings)}
                                    className="px-2 py-0.5 text-[10px] bg-gray-700 text-gray-400 rounded hover:bg-gray-600"
                                >
                                    ⚙️
                                </button>
                            </div>
                        </div>

                        {/* Settings Popover */}
                        {showAdSettings && (
                            <div className="absolute top-full right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded shadow-xl p-3 z-50 flex flex-col gap-3">
                                <div className="flex flex-col gap-1">
                                    <label className="text-[10px] text-gray-400 font-bold uppercase">Position</label>
                                    <select
                                        value={adPosition}
                                        onChange={(e) => setAdPosition(e.target.value as AdPosition)}
                                        className="bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs text-white"
                                    >
                                        <option value="top-left">Top Left</option>
                                        <option value="top-right">Top Right</option>
                                        <option value="top-center">Top Center</option>
                                        <option value="bottom-left">Bottom Left</option>
                                        <option value="bottom-right">Bottom Right</option>
                                        <option value="bottom-center">Bottom Center</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-[10px] text-gray-400 font-bold uppercase flex justify-between">
                                        <span>Size</span>
                                        <span>{adSize}%</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="5" max="50"
                                        value={adSize}
                                        onChange={(e) => setAdSize(parseInt(e.target.value))}
                                        className="w-full h-1 accent-orange-500"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-[10px] text-gray-400 font-bold uppercase flex justify-between">
                                        <span>Opacity</span>
                                        <span>{adOpacity}%</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="10" max="100"
                                        value={adOpacity}
                                        onChange={(e) => setAdOpacity(parseInt(e.target.value))}
                                        className="w-full h-1 accent-orange-500"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="h-6 w-px bg-gray-700 mx-2" />

                    <button
                        onClick={startStreaming}
                        className={clsx(
                            "flex items-center gap-2 px-4 py-1.5 rounded-full font-bold text-sm transition-all",
                            isStreaming ? "bg-red-600 hover:bg-red-700 animate-pulse" : "bg-gray-700 hover:bg-green-600"
                        )}
                    >
                        <Radio className="w-4 h-4" />
                        {isStreaming ? 'ON AIR' : 'GO LIVE'}
                    </button>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                <div className="flex-1 flex flex-col p-4 gap-4">
                    <div className="relative flex-1 bg-black rounded-lg overflow-hidden border border-gray-700 shadow-2xl">
                        <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded z-10 flex items-center gap-1">
                            <span>PROGRAM</span>
                        </div>
                        {programStream ? (
                            <div className="relative w-full h-full">
                                <VideoPlayer stream={programStream} className="w-full h-full object-contain" />
                                <ScoreOverlay />
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500 flex-col gap-2">
                                <Maximize2 className="w-8 h-8 opacity-50" />
                                <span>No Active Program Feed</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="w-96 flex flex-col border-l border-gray-700 bg-gray-800/50">
                    <div className="p-4 flex-1 overflow-y-auto">
                        <div className="flex justify-between items-center mb-2">
                            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Sources</h2>
                            <button
                                onClick={() => setShowConnect(true)}
                                className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center gap-1"
                            >
                                <Share2 className="w-3 h-3" /> Share Link
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            {Object.entries(peers).map(([id, { stream }]) => (
                                <div
                                    key={id}
                                    onClick={() => setSelectedCameraId(id)}
                                    className={clsx(
                                        "cursor-pointer relative aspect-video bg-black rounded border-2 overflow-hidden transition-all hover:border-blue-400",
                                        selectedCameraId === id ? "border-green-500 ring-2 ring-green-500/50" : "border-transparent"
                                    )}
                                >
                                    <div className="absolute top-1 left-1 bg-black/70 px-1 text-[10px] rounded text-white z-10 max-w-[120px] flex items-center gap-1">
                                        {editingName === id ? (
                                            <input
                                                autoFocus
                                                className="bg-transparent border-b border-white outline-none w-16"
                                                defaultValue={cameraNames[id] || `CAM-${id.slice(0, 4)}`}
                                                onBlur={(e) => {
                                                    setCameraNames(prev => ({ ...prev, [id]: e.target.value }));
                                                    setEditingName(null);
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        setCameraNames(prev => ({ ...prev, [id]: e.currentTarget.value }));
                                                        setEditingName(null);
                                                    }
                                                }}
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        ) : (
                                            <span
                                                onClick={(e) => { e.stopPropagation(); setEditingName(id); }}
                                                className="truncate hover:text-blue-300 cursor-text"
                                            >
                                                {cameraNames[id] || `CAM-${id.slice(0, 4)}`}
                                            </span>
                                        )}
                                    </div>
                                    {/* Volume Slider - Overlay on Camera Box */}
                                    <div
                                        className="absolute bottom-1 left-1 right-1 bg-black/50 p-1 rounded flex items-center gap-1 z-10"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <button
                                            onClick={() => {
                                                const isMuted = !muted[id];
                                                setMuted(prev => ({ ...prev, [id]: isMuted }));
                                                if (peersRef.current[id]?.gainNode) {
                                                    peersRef.current[id].gainNode!.gain.value = isMuted ? 0 : (volumes[id] || 1);
                                                }
                                            }}
                                            className={clsx("p-0.5 rounded", muted[id] ? "bg-red-500 text-white" : "text-green-400")}
                                        >
                                            <div className="text-[8px] font-bold">{muted[id] ? 'MUTE' : 'VOL'}</div>
                                        </button>
                                        <input
                                            type="range"
                                            min="0" max="1" step="0.1"
                                            value={muted[id] ? 0 : (volumes[id] || 1)}
                                            onChange={(e) => {
                                                const val = parseFloat(e.target.value);
                                                setVolumes(prev => ({ ...prev, [id]: val }));
                                                // Unmute if dragging slider
                                                if (muted[id]) setMuted(prev => ({ ...prev, [id]: false }));

                                                // Update Gain Node
                                                if (peersRef.current[id]?.gainNode) {
                                                    peersRef.current[id].gainNode!.gain.value = val;
                                                }
                                            }}
                                            className="w-full h-1 accent-green-500 cursor-pointer"
                                        />
                                    </div>
                                    {stream ? <VideoPlayer stream={stream} /> : <div className="text-xs text-gray-500 p-4">Loading...</div>}
                                </div>
                            ))}
                            {Object.keys(peers).length === 0 && (
                                <div className="col-span-2 py-8 text-center text-xs text-gray-500 border border-dashed border-gray-700 rounded flex flex-col items-center gap-2">
                                    <span>Waiting for cameras...</span>
                                    <button onClick={() => setShowConnect(true)} className="text-blue-400 underline">Add First Camera</button>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="p-4 border-t border-gray-700 bg-gray-900">
                        <ScoreControls />
                    </div>
                </div>
            </div>
        </div>
    );
}

function VideoPlayer({ stream, className }: { stream: MediaStream, className?: string }) {
    const ref = useRef<HTMLVideoElement>(null);
    useEffect(() => {
        if (ref.current) ref.current.srcObject = stream;
    }, [stream]);
    return <video ref={ref} autoPlay muted playsInline className={clsx("w-full h-full object-cover", className)} />;
}

export default function DirectorPage() {
    return (
        <Suspense fallback={<div className="text-white text-center mt-20">Loading Director...</div>}>
            <DirectorContent />
        </Suspense>
    );
}
