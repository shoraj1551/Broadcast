'use client';

import { useState, useEffect } from 'react';
import { useScoreStore } from '@/store/useScoreStore';
import { RefreshCw, Link as LinkIcon } from 'lucide-react';

export default function ScoreControls() {
    const {
        runs, wickets, overs, balls,
        battingTeam, bowlingTeam,
        striker, nonStriker, bowler,
        updateScore, fetchScoreFromUrl, isAutoSync, setAutoSync,
        theme, setTheme
    } = useScoreStore();

    const [cricHeroesUrl, setCricHeroesUrl] = useState('');

    // Polling Effect
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isAutoSync && cricHeroesUrl) {
            // Fetch immediately
            fetchScoreFromUrl(cricHeroesUrl);
            // Then every 10 seconds
            interval = setInterval(() => {
                fetchScoreFromUrl(cricHeroesUrl);
            }, 10000);
        }
        return () => clearInterval(interval);
    }, [isAutoSync, cricHeroesUrl, fetchScoreFromUrl]);

    return (
        <div className="space-y-4">

            {/* Theme Selector */}
            <div className="flex bg-gray-900 p-1 rounded-lg border border-gray-700">
                {(['modern', 'classic', 'minimal'] as const).map((t) => (
                    <button
                        key={t}
                        onClick={() => setTheme(t)}
                        className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded-md transition-all ${theme === t
                            ? 'bg-blue-600 text-white shadow'
                            : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                            }`}
                    >
                        {t}
                    </button>
                ))}
            </div>
            {/* External Integration */}
            <div className="bg-blue-900/20 p-3 rounded-lg border border-blue-500/30">
                <div className="flex items-center gap-2 mb-2">
                    <LinkIcon className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-bold text-blue-400 uppercase">External Sync (CricHeroes)</span>
                </div>
                <input
                    type="text"
                    value={cricHeroesUrl}
                    onChange={(e) => setCricHeroesUrl(e.target.value)}
                    placeholder="Paste Scorecard URL here..."
                    className="w-full bg-black/50 border border-blue-500/30 rounded px-2 py-1 text-xs mb-2 text-white"
                />
                <button
                    onClick={() => setAutoSync(!isAutoSync)}
                    disabled={!cricHeroesUrl}
                    className={`w-full flex items-center justify-center gap-2 px-2 py-1.5 rounded text-xs font-bold transition-all ${isAutoSync
                        ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                        : 'bg-blue-600 hover:bg-blue-700'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    <RefreshCw className={`w-3 h-3 ${isAutoSync ? 'animate-spin' : ''}`} />
                    {isAutoSync ? 'SYNCING LIVE...' : 'START AUTO-SYNC'}
                </button>
            </div>

            <div className="h-px bg-gray-700 my-2" />

            {/* Manual Controls (Disabled if Syncing is On?) - Optional, let's keep them enabled as override */}

            <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                    <label className="text-[10px] text-gray-400">Batting Team</label>
                    <input
                        className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs"
                        value={battingTeam}
                        onChange={(e) => updateScore({ battingTeam: e.target.value })}
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] text-gray-400">Bowling Team</label>
                    <input
                        className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs"
                        value={bowlingTeam}
                        onChange={(e) => updateScore({ bowlingTeam: e.target.value })}
                    />
                </div>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
                <div className="col-span-2 bg-gray-800 rounded p-2 border border-gray-700">
                    <div className="text-[10px] text-gray-400 mb-1">RUNS / WKTS</div>
                    <div className="flex items-center justify-center gap-2">
                        <input
                            type="number"
                            className="w-12 bg-black text-center border border-gray-600 rounded text-lg font-bold"
                            value={runs}
                            onChange={(e) => updateScore({ runs: parseInt(e.target.value) || 0 })}
                        />
                        <span className="text-gray-500">/</span>
                        <input
                            type="number"
                            className="w-8 bg-black text-center border border-gray-600 rounded text-lg font-bold"
                            value={wickets}
                            onChange={(e) => updateScore({ wickets: parseInt(e.target.value) || 0 })}
                        />
                    </div>
                </div>
                <div className="col-span-2 bg-gray-800 rounded p-2 border border-gray-700">
                    <div className="text-[10px] text-gray-400 mb-1">OVERS</div>
                    <div className="flex items-center justify-center gap-1">
                        <input
                            type="number"
                            className="w-10 bg-black text-center border border-gray-600 rounded text-lg font-bold"
                            value={overs}
                            onChange={(e) => updateScore({ overs: parseInt(e.target.value) || 0 })}
                        />
                        <span className="text-gray-500">.</span>
                        <input
                            type="number"
                            className="w-8 bg-black text-center border border-gray-600 rounded text-lg font-bold"
                            value={balls}
                            onChange={(e) => updateScore({ balls: parseInt(e.target.value) || 0 })}
                        />
                    </div>
                </div>
            </div>

            {/* Batsmen & Bowler */}
            <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                    <input
                        className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs"
                        placeholder="Striker"
                        value={striker}
                        onChange={(e) => updateScore({ striker: e.target.value })}
                    />
                    <input
                        className="bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs"
                        placeholder="Non-Striker"
                        value={nonStriker}
                        onChange={(e) => updateScore({ nonStriker: e.target.value })}
                    />
                </div>
                <input
                    className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs"
                    placeholder="Bowler"
                    value={bowler}
                    onChange={(e) => updateScore({ bowler: e.target.value })}
                />
            </div>

            <div className="flex gap-2">
                <button
                    onClick={() => updateScore({ runs: runs + 1 })}
                    className="flex-1 bg-green-900 border border-green-700 hover:bg-green-800 text-green-100 py-2 rounded text-xs font-bold"
                >
                    +1 Run
                </button>
                <button
                    onClick={() => updateScore({ runs: runs + 4 })}
                    className="flex-1 bg-green-900 border border-green-700 hover:bg-green-800 text-green-100 py-2 rounded text-xs font-bold"
                >
                    +4
                </button>
                <button
                    onClick={() => updateScore({ runs: runs + 6 })}
                    className="flex-1 bg-green-900 border border-green-700 hover:bg-green-800 text-green-100 py-2 rounded text-xs font-bold"
                >
                    +6
                </button>
                <button
                    onClick={() => updateScore({ wickets: wickets + 1 })}
                    className="flex-1 bg-red-900 border border-red-700 hover:bg-red-800 text-red-100 py-2 rounded text-xs font-bold"
                >
                    WICKET
                </button>
            </div>

            <button
                onClick={() => {
                    const newBalls = balls + 1;
                    if (newBalls >= 6) {
                        updateScore({ balls: 0, overs: overs + 1 });
                    } else {
                        updateScore({ balls: newBalls });
                    }
                }}
                className="w-full bg-gray-700 hover:bg-gray-600 text-xs py-1 rounded"
            >
                Legal Ball (+1 Ball)
            </button>
        </div>
    );
}
