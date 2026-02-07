'use client';

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
// @ts-ignore
import SimplePeer from 'simple-peer';
import { Maximize, Zap, ZapOff } from 'lucide-react';
import clsx from 'clsx';

const getSocketUrl = () => {
    if (typeof window !== 'undefined') {
        return `${window.location.protocol}//${window.location.hostname}:5000`;
    }
    return 'http://localhost:5000';
};

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function CameraContent() {
    const searchParams = useSearchParams();
    const matchId = searchParams.get('matchId') || 'match-1'; // Default if none provided

    const videoRef = useRef<HTMLVideoElement>(null);
    const [status, setStatus] = useState('Initializing...');
    const [socket, setSocket] = useState<Socket | null>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [isWakeLockActive, setIsWakeLockActive] = useState(false);

    // Wake Lock Ref
    const wakeLockRef = useRef<any>(null);

    const toggleFullScreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    const requestWakeLock = async () => {
        try {
            if ('wakeLock' in navigator) {
                // @ts-ignore
                wakeLockRef.current = await navigator.wakeLock.request('screen');
                setIsWakeLockActive(true);
                setStatus(prev => prev + ' | Wake Lock Active');

                wakeLockRef.current.addEventListener('release', () => {
                    setIsWakeLockActive(false);
                    console.log('Wake Lock released');
                });
            } else {
                console.log('Wake Lock API not supported.');
            }
        } catch (err: any) {
            console.error(`${err.name}, ${err.message}`);
        }
    };

    useEffect(() => {
        // 1. Get Camera
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: true })
            .then((currentStream) => {
                setStream(currentStream);
                if (videoRef.current) videoRef.current.srcObject = currentStream;
                setStatus('Camera Ready');

                // 2. Connect Socket
                const newSocket = io(getSocketUrl());
                setSocket(newSocket);

                newSocket.on('connect', () => {
                    setStatus(`Connected to ${matchId}`);
                    newSocket.emit('join-room', matchId, 'camera');
                });

                newSocket.on('offer', (data: any) => {
                    console.log('Received offer from Director', data.caller);
                    setStatus('LIVE WITH DIRECTOR');

                    const peer = new SimplePeer({
                        initiator: false,
                        trickle: false,
                        stream: currentStream,
                    });

                    peer.on('signal', (signal: any) => {
                        newSocket.emit('answer', { target: data.caller, caller: newSocket.id, signal });
                    });

                    peer.signal(data.signal);
                });
            })
            .catch(err => {
                console.error(err);
                setStatus('Camera Error: ' + err.message);
            });

        // Try to request wake lock automatically on mount
        requestWakeLock();

        return () => {
            if (wakeLockRef.current) wakeLockRef.current.release();
        };
    }, [matchId]);

    // Re-request wake lock if visibility changes (e.g. switching tabs then back)
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                requestWakeLock();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, []);

    return (
        <div className="relative flex flex-col items-center justify-center min-h-screen bg-black text-white overflow-hidden">
            {/* Overlay UI */}
            <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-10 flex justify-between items-start">
                <div className="flex flex-col">
                    <h1 className="text-xs font-mono font-bold text-gray-300">CAM-1</h1>
                    <p className={clsx("text-xs font-bold", status.includes('LIVE') ? "text-red-500 animate-pulse" : "text-yellow-500")}>
                        {status}
                    </p>
                </div>

                <div className="flex gap-4">
                    <button onClick={requestWakeLock} className="p-2 bg-white/10 rounded-full backdrop-blur">
                        {isWakeLockActive ? <Zap className="w-5 h-5 text-yellow-400 fill-current" /> : <ZapOff className="w-5 h-5 text-gray-400" />}
                    </button>
                    <button onClick={toggleFullScreen} className="p-2 bg-white/10 rounded-full backdrop-blur">
                        <Maximize className="w-5 h-5 text-white" />
                    </button>
                </div>
            </div>

            <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />

            {/* Tally Light Overlay (Red border when LIVE) */}
            {status.includes('LIVE') && (
                <div className="absolute inset-0 border-[8px] border-red-600 pointer-events-none animate-pulse"></div>
            )}
        </div>
    );
}

export default function CameraPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center min-h-screen bg-black text-white">Loading Camera...</div>}>
            <CameraContent />
        </Suspense>
    );
}
