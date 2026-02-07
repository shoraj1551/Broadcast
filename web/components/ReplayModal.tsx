'use client';

import { useRef, useState, useEffect } from 'react';
import { X, Play, Pause, FastForward, Rewind, ZoomIn, Move } from 'lucide-react';
import clsx from 'clsx';

interface ReplayModalProps {
    videoUrl: string;
    onClose: () => void;
}

export default function ReplayModal({ videoUrl, onClose }: ReplayModalProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Playback State
    const [isPlaying, setIsPlaying] = useState(true);
    const [speed, setSpeed] = useState(0.5); // Default to 0.5x for analysis
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    // Zoom/Pan State
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.playbackRate = speed;
        }
    }, [speed]);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) videoRef.current.pause();
            else videoRef.current.play();
            setIsPlaying(!isPlaying);
        }
    };

    const changeSpeed = (newSpeed: number) => {
        if (videoRef.current) {
            videoRef.current.playbackRate = newSpeed;
            setSpeed(newSpeed);
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
            videoRef.current.playbackRate = speed;
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const time = parseFloat(e.target.value);
        if (videoRef.current) {
            videoRef.current.currentTime = time;
            setCurrentTime(time);
        }
    };

    const stepFrame = (frames: number) => {
        if (videoRef.current) {
            videoRef.current.pause();
            setIsPlaying(false);
            // Assume 30fps
            videoRef.current.currentTime += frames * (1 / 30);
        }
    };

    // Zoom Logic
    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();
        const newScale = Math.max(1, Math.min(5, scale + (e.deltaY * -0.001)));
        setScale(newScale);
        if (newScale === 1) setPosition({ x: 0, y: 0 }); // Reset pos if zoomed out
    };

    // Pan Logic
    const handleMouseDown = (e: React.MouseEvent) => {
        if (scale > 1) {
            setIsDragging(true);
            setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging && scale > 1) {
            setPosition({
                x: e.clientX - dragStart.x,
                y: e.clientY - dragStart.y
            });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const formatTime = (t: number) => {
        const mins = Math.floor(t / 60);
        const secs = Math.floor(t % 60);
        const ms = Math.floor((t % 1) * 100);
        return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4">
            <button onClick={onClose} className="absolute top-4 right-4 text-white p-2 hover:bg-white/20 rounded-full z-50">
                <X className="w-8 h-8" />
            </button>

            {/* Video Container with Zoom/Pan */}
            <div
                ref={containerRef}
                className="relative w-full max-w-6xl aspect-video bg-black border border-gray-800 shadow-2xl rounded-lg overflow-hidden cursor-move"
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
            >
                <div className="absolute top-4 left-4 pointer-events-none z-10 flex gap-2">
                    <div className="bg-red-600 px-3 py-1 rounded text-white font-bold animate-pulse text-xs">
                        REPLAY MODE
                    </div>
                    {scale > 1 && (
                        <div className="bg-blue-600 px-3 py-1 rounded text-white font-bold text-xs">
                            ZOOM {scale.toFixed(1)}x
                        </div>
                    )}
                </div>

                <video
                    ref={videoRef}
                    src={videoUrl}
                    autoPlay
                    loop
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    className="w-full h-full object-contain transition-transform duration-75 ease-linear"
                    style={{
                        transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`
                    }}
                />
            </div>

            {/* Controls */}
            <div className="mt-4 w-full max-w-6xl bg-gray-900 p-4 rounded-xl border border-gray-800">
                {/* Seek Bar */}
                <div className="flex items-center gap-4 mb-4">
                    <span className="text-xs font-mono text-blue-400 min-w-[60px]">{formatTime(currentTime)}</span>
                    <input
                        type="range"
                        min="0"
                        max={duration || 100}
                        step="0.033" // 1 frame at 30fps
                        value={currentTime}
                        onChange={handleSeek}
                        className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <span className="text-xs font-mono text-gray-500 min-w-[60px]">{formatTime(duration)}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">

                    {/* Frame Stepping */}
                    <div className="flex items-center gap-2 bg-black/30 p-1.5 rounded-lg border border-gray-700">
                        <button onClick={() => stepFrame(-1)} className="p-2 hover:bg-white/10 rounded text-gray-300" title="Prev Frame">
                            <Rewind className="w-4 h-4" />
                        </button>
                        <button onClick={togglePlay} className={clsx("w-10 h-10 flex items-center justify-center rounded-full font-bold", isPlaying ? "bg-red-500 text-white" : "bg-green-500 text-black")}>
                            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current pl-0.5" />}
                        </button>
                        <button onClick={() => stepFrame(1)} className="p-2 hover:bg-white/10 rounded text-gray-300" title="Next Frame">
                            <FastForward className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Speed Controls */}
                    <div className="flex items-center gap-1 bg-black/30 p-1.5 rounded-lg border border-gray-700">
                        {[0.25, 0.5, 1.0].map(s => (
                            <button
                                key={s}
                                onClick={() => changeSpeed(s)}
                                className={clsx("px-3 py-1.5 text-xs font-bold rounded transition-colors", speed === s ? "bg-blue-600 text-white" : "hover:bg-white/10 text-gray-400")}
                            >
                                {s}x
                            </button>
                        ))}
                    </div>

                    {/* Zoom Hint */}
                    <div className="flex items-center gap-2 text-xs text-gray-500 hidden sm:flex">
                        <ZoomIn className="w-4 h-4" />
                        <span>Scroll to Zoom</span>
                        <div className="w-px h-4 bg-gray-700 mx-2"></div>
                        <Move className="w-4 h-4" />
                        <span>Drag to Pan</span>
                    </div>

                    {/* Reset Zoom Button */}
                    {scale > 1 && (
                        <button
                            onClick={() => { setScale(1); setPosition({ x: 0, y: 0 }); }}
                            className="bg-gray-800 hover:bg-gray-700 text-white px-3 py-1.5 rounded text-xs font-bold border border-gray-600"
                        >
                            RESET VIEW
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
