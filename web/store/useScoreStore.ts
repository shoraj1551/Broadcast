import { create } from 'zustand';

interface ScoreState {
    runs: number;
    wickets: number;
    overs: number;
    balls: number;
    target: number;
    battingTeam: string;
    bowlingTeam: string;
    striker: string;
    strikerRuns: number;
    strikerBalls: number;
    nonStriker: string;
    nonStrikerRuns: number;
    nonStrikerBalls: number;
    bowler: string;
    bowlerOvers: number;
    bowlerRuns: number;
    bowlerWickets: number;
    theme: 'classic' | 'modern' | 'minimal';

    // Actions
    setTheme: (theme: 'classic' | 'modern' | 'minimal') => void;
    addRun: (run: number) => void;
    addWicket: () => void;
    addBall: () => void; // also handles over increment
    setTeams: (batting: string, bowling: string) => void;
    updateBatter: (striker: boolean, runs: number, balls: number) => void; // simplistic update
    updateScore: (newScore: Partial<ScoreState>) => void;
    fetchScoreFromUrl: (url: string) => Promise<void>;
    isAutoSync: boolean;
    setAutoSync: (status: boolean) => void;
    reset: () => void;
}

export const useScoreStore = create<ScoreState>((set) => ({
    runs: 0,
    wickets: 0,
    overs: 0,
    balls: 0,
    target: 0,
    battingTeam: 'Team A',
    bowlingTeam: 'Team B',
    striker: 'Batter 1',
    strikerRuns: 0,
    strikerBalls: 0,
    nonStriker: 'Batter 2',
    nonStrikerRuns: 0,
    nonStrikerBalls: 0,
    bowler: 'Bowler 1',
    bowlerOvers: 0,
    bowlerRuns: 0,
    bowlerWickets: 0,
    isAutoSync: false,
    theme: 'modern',

    setTheme: (theme) => set({ theme }),

    addRun: (run) => set((state) => ({
        runs: state.runs + run,
        strikerRuns: state.strikerRuns + run,
        bowlerRuns: state.bowlerRuns + run
    })),
    addWicket: () => set((state) => ({
        wickets: state.wickets + 1,
        bowlerWickets: state.bowlerWickets + 1
    })),
    addBall: () => set((state) => {
        let newBalls = state.balls + 1;
        let newOvers = state.overs;
        if (newBalls === 6) {
            newBalls = 0;
            newOvers += 1;
            // logic to switch bowler or ends would go here
        }
        return { balls: newBalls, overs: newOvers, strikerBalls: state.strikerBalls + 1 };
    }),
    setTeams: (batting, bowling) => set({ battingTeam: batting, bowlingTeam: bowling }),
    updateBatter: (striker, runs, balls) => set(() =>
        striker ? { strikerRuns: runs, strikerBalls: balls } : { nonStrikerRuns: runs, nonStrikerBalls: balls }
    ),
    updateScore: (newScore) => set((state) => ({ ...state, ...newScore })),
    setAutoSync: (status) => set({ isAutoSync: status }),
    fetchScoreFromUrl: async (url) => {
        try {
            const baseUrl = typeof window !== 'undefined'
                ? `${window.location.protocol}//${window.location.hostname}:5000`
                : 'http://localhost:5000';
            const res = await fetch(`${baseUrl}/api/score/fetch`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });
            const data = await res.json();
            if (data && !data.error) {
                set((state) => ({
                    ...state,
                    runs: data.runs,
                    wickets: data.wickets,
                    overs: data.overs,
                    balls: data.balls,
                    battingTeam: data.battingTeam || state.battingTeam,
                    bowlingTeam: data.bowlingTeam || state.bowlingTeam
                }));
            }
        } catch (error) {
            console.error('Failed to fetch score:', error);
        }
    },
    reset: () => set({ runs: 0, wickets: 0, overs: 0, balls: 0 }),
}));
