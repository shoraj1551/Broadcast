'use client';

import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Smartphone, Wifi, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

interface ConnectModalProps {
    onClose: () => void;
    matchId?: string;
}

export default function ConnectModal({ onClose, matchId = 'match-1' }: ConnectModalProps) {
    const [ip, setIp] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        // Try to guess IP or just default to window.location.hostname
        if (typeof window !== 'undefined') {
            setIp(window.location.hostname);
        }
    }, []);

    const [origin, setOrigin] = useState('');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            setIp(window.location.hostname);
            setOrigin(window.location.origin);
        }
    }, []);

    const url = `${origin}/camera?matchId=${matchId}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`Join my Broadcast Camera: ${url}`)}`;

    const copyToClipboard = () => {
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-md w-full shadow-2xl relative"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>

                    <div className="flex flex-col items-center text-center space-y-4">
                        <div className="bg-blue-600/20 p-3 rounded-full">
                            <Smartphone className="w-8 h-8 text-blue-400" />
                        </div>

                        <div>
                            <h2 className="text-xl font-bold text-white">Connect a Camera</h2>
                            <p className="text-gray-400 text-sm mt-1">Scan this QR code with your mobile device to join the stream as a camera source.</p>
                        </div>

                        <div className="bg-white p-4 rounded-xl shadow-inner">
                            <QRCodeSVG value={url} size={200} level="H" />
                        </div>

                        <div className="w-full space-y-2">
                            <label className="text-xs text-gray-500 font-mono uppercase tracking-wider block text-left">
                                Public URL (Tunnel/ngrok)
                            </label>
                            <input
                                type="text"
                                value={ip}
                                onChange={(e) => {
                                    setIp(e.target.value);
                                    // If it's a full URL, extract origin, else just set IP
                                    try {
                                        if (e.target.value.startsWith('http')) {
                                            setOrigin(new URL(e.target.value).origin);
                                        } else {
                                            setOrigin(`${window.location.protocol}//${e.target.value}:3000`);
                                        }
                                    } catch (e) { }
                                }}
                                className="w-full bg-gray-800 border border-gray-700 rounded-lg py-2 px-3 text-white font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Paste your localtunnel URL here..."
                            />
                            <p className="text-[10px] text-gray-500 text-left">
                                * Paste the <code>https://...loca.lt</code> link here to generate a working QR code for iPhone.
                            </p>
                        </div>

                        <div className="w-full space-y-4 pt-2">
                            <div className="flex bg-gray-800 p-1 rounded-lg border border-gray-700">
                                <button
                                    onClick={() => setOrigin(origin.replace('mode=commentator', '').replace('?&', '?').replace('&&', '&').replace(/\?$/, ''))}
                                    className={clsx("flex-1 py-1.5 text-[10px] font-bold uppercase rounded-md transition-all", !url.includes('mode=commentator') ? "bg-blue-600 text-white" : "text-gray-500")}
                                >
                                    Camera
                                </button>
                                <button
                                    onClick={() => setOrigin(`${origin}${origin.includes('?') ? '&' : '?'}mode=commentator`)}
                                    className={clsx("flex-1 py-1.5 text-[10px] font-bold uppercase rounded-md transition-all", url.includes('mode=commentator') ? "bg-purple-600 text-white" : "text-gray-500")}
                                >
                                    Commentator
                                </button>
                            </div>

                            <div className="flex items-center gap-2 p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                                <code className="text-xs text-blue-300 flex-1 truncate text-left">{url}</code>
                                <button
                                    onClick={copyToClipboard}
                                    className="text-gray-400 hover:text-white transition-colors"
                                >
                                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* WhatsApp Share Button */}
                    <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold py-3 rounded-xl transition-all shadow-lg mt-4"
                    >
                        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/WhatsApp.svg/1200px-WhatsApp.svg.png" alt="WhatsApp" className="w-5 h-5" />
                        Share Link via WhatsApp
                    </a>

                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
