'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Camera, MonitorPlay, Radio, Share2, Smartphone, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import ConnectModal from '@/components/ConnectModal';

export default function Home() {
  const [showConnect, setShowConnect] = useState(false);

  return (
    <div className="min-h-screen bg-black text-white selection:bg-blue-500/30 overflow-hidden relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-black to-black pointer-events-none" />

      {/* Navbar */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-10 px-6 py-6 flex justify-between items-center max-w-7xl mx-auto"
      >
        <div className="flex items-center gap-2">
          <Radio className="w-6 h-6 text-blue-500" />
          <span className="font-bold text-xl tracking-tight">StreamCric</span>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => setShowConnect(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-700 hover:bg-white/5 transition-colors text-sm font-medium"
          >
            <Share2 className="w-4 h-4" />
            Connect Camera
          </button>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <main className="relative z-10 flex flex-col items-center justify-center pt-20 pb-32 px-4 text-center">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold uppercase tracking-wider border border-blue-500/20 mb-6 inline-block">
            Professional Cricket Broadcasting
          </span>
          <h1 className="text-5xl md:text-7xl font-black mb-6 bg-clip-text text-transparent bg-gradient-to-br from-white via-gray-200 to-gray-600 max-w-4xl mx-auto leading-tight">
            Turn your phone into a <br />
            <span className="text-blue-500 inline-block">Pro Camera.</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-12">
            Broadcast live cricket matches to YouTube with multi-camera angles,
            real-time scoring overlays, and instant replay. All from your browser.
          </p>
        </motion.div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl px-4">
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Link href="/camera" className="group relative block p-8 bg-gray-900/50 rounded-3xl border border-gray-800 hover:border-blue-500/50 hover:bg-gray-800/80 transition-all duration-300 h-full overflow-hidden">
              <div className="absolute top-0 right-0 p-32 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-transform group-hover:scale-110" />
              <div className="relative z-10 flex flex-col items-start text-left h-full">
                <div className="p-3 bg-blue-500/20 rounded-xl mb-6 group-hover:bg-blue-500 group-hover:text-white transition-colors text-blue-400">
                  <Camera className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold mb-2 text-white">Join as Camera</h2>
                <p className="text-gray-400 mb-6 flex-1">Use this device to stream video to the director. Supports front/back cameras.</p>

                <div className="flex items-center gap-2 text-sm font-bold text-blue-400 group-hover:translate-x-1 transition-transform">
                  Start Camera <span className="text-lg">→</span>
                </div>
              </div>
            </Link>
          </motion.div>

          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Link href="/director" className="group relative block p-8 bg-gray-900/50 rounded-3xl border border-gray-800 hover:border-purple-500/50 hover:bg-gray-800/80 transition-all duration-300 h-full overflow-hidden">
              <div className="absolute top-0 right-0 p-32 bg-purple-500/10 rounded-full blur-3xl -mr-16 -mt-16 transition-transform group-hover:scale-110" />
              <div className="relative z-10 flex flex-col items-start text-left h-full">
                <div className="p-3 bg-purple-500/20 rounded-xl mb-6 group-hover:bg-purple-500 group-hover:text-white transition-colors text-purple-400">
                  <MonitorPlay className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold mb-2 text-white">Director Dashboard</h2>
                <p className="text-gray-400 mb-6 flex-1">Mix feeds, manage scores, control replay, and stream to YouTube.</p>

                <div className="flex items-center gap-2 text-sm font-bold text-purple-400 group-hover:translate-x-1 transition-transform">
                  Open Dashboard <span className="text-lg">→</span>
                </div>
              </div>
            </Link>
          </motion.div>
        </div>

        {/* Sandbox Link */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-8"
        >
          <Link href="/director?matchId=sandbox-test" className="text-gray-500 hover:text-white underline text-sm tracking-widest uppercase font-bold transition-colors">
            — Enter Sandbox Mode —
          </Link>
        </motion.div>

        {/* Feature Highlights */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl text-left"
        >
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
            <Users className="w-8 h-8 text-green-400 mb-4" />
            <h3 className="font-bold text-lg mb-2">Unlimited Cameras</h3>
            <p className="text-gray-400 text-sm">Add as many angles as your network can handle. Fieldside, stumps, or commentary box.</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
            <Smartphone className="w-8 h-8 text-yellow-400 mb-4" />
            <h3 className="font-bold text-lg mb-2">Wireless & Free</h3>
            <p className="text-gray-400 text-sm">No cables needed. Uses local Wi-Fi for low latency transmission.</p>
          </div>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
            <Share2 className="w-8 h-8 text-pink-400 mb-4" />
            <h3 className="font-bold text-lg mb-2">Easy Sharing</h3>
            <p className="text-gray-400 text-sm">Scan a QR code to join instantly. No app installation required.</p>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-8 text-center text-gray-600 text-sm">
        <p>&copy; 2024 StreamCric. Built for Cricket Lovers.</p>
      </footer>

      {showConnect && <ConnectModal onClose={() => setShowConnect(false)} />}
    </div>
  );
}
