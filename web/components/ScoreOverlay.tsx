import { useScoreStore } from '../store/useScoreStore';
import clsx from 'clsx';

export default function ScoreOverlay({ className }: { className?: string }) {
    const {
        runs, wickets, overs, balls,
        battingTeam, bowlingTeam,
        striker, bowler,
        theme
    } = useScoreStore();

    // --- THEMES ---

    if (theme === 'minimal') {
        // Minimal: Just a small bar at the bottom right
        return (
            <div className={clsx("absolute bottom-8 right-8 bg-black/80 text-white px-4 py-2 rounded-lg border border-white/20 font-mono shadow-2xl", className)}>
                <div className="flex items-center gap-4 text-xl font-bold">
                    <span className="text-yellow-400">{battingTeam.substring(0, 3).toUpperCase()}</span>
                    <span>{runs}/{wickets}</span>
                    <span className="text-gray-400 text-sm">({overs}.{balls})</span>
                </div>
            </div>
        );
    }

    if (theme === 'classic') {
        // Classic: TV Broadcast style bar at bottom
        return (
            <div className={clsx("absolute bottom-10 left-10 right-10", className)}>
                <div className="flex bg-gradient-to-r from-blue-900 to-blue-800 text-white border-2 border-white rounded-lg overflow-hidden shadow-2xl">
                    {/* Team Name */}
                    <div className="bg-blue-950 px-6 py-3 flex items-center justify-center border-r border-blue-700 min-w-[150px]">
                        <span className="font-bold text-2xl uppercase tracking-wider">{battingTeam}</span>
                    </div>

                    {/* Score */}
                    <div className="px-8 py-3 flex items-center gap-6 bg-blue-900 flex-1">
                        <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-black text-yellow-400">{runs}/{wickets}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs text-blue-300 font-bold uppercase tracking-widest">OVERS</span>
                            <span className="text-2xl font-bold">{overs}.{balls}</span>
                        </div>
                    </div>

                    {/* Project RR / Status */}
                    <div className="bg-white text-blue-900 px-6 py-3 flex items-center font-bold">
                        <span>CRR: {(runs / (overs + (balls / 6) || 1)).toFixed(2)}</span>
                    </div>
                </div>
            </div>
        );
    }

    // Default: Modern
    return (
        <div className={clsx("absolute bottom-6 left-6 text-white font-sans", className)}>
            <div className="bg-black/90 rounded-2xl overflow-hidden border border-white/10 shadow-2xl backdrop-blur-sm w-[400px]">
                {/* Header: Teams */}
                <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-900 to-indigo-900">
                    <div className="font-bold text-lg">{battingTeam}</div>
                    <div className="text-xs text-purple-200 font-semibold tracking-wider">VS</div>
                    <div className="font-bold text-gray-400">{bowlingTeam}</div>
                </div>

                {/* Main Score Area */}
                <div className="px-5 py-4 flex items-center justify-between">
                    <div>
                        <div className="text-6xl font-black tracking-tighter tabular-nums bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent">
                            {runs}/{wickets}
                        </div>
                        <div className="text-sm text-gray-400 mt-1 font-medium">
                            <span className="text-indigo-400">OVERS</span> {overs}.{balls}
                        </div>
                    </div>

                    {/* Current Batter/Bowler Mini Stats */}
                    <div className="flex flex-col gap-2 text-right">
                        <div className="text-sm">
                            <div className="text-white font-bold">{striker} *</div>
                            {/* <div className="text-xs text-gray-500">12 (8)</div> */}
                        </div>
                        <div className="text-sm">
                            <div className="text-gray-400">{bowler}</div>
                            {/* <div className="text-xs text-gray-500">1/14</div> */}
                        </div>
                    </div>
                </div>

                {/* Footer Bar */}
                <div className="h-1 w-full bg-gray-800">
                    <div className="h-full bg-indigo-500 animate-pulse w-full"></div>
                </div>
            </div>
        </div>
    );
}
