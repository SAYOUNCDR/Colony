import { create } from 'zustand';

type Player = { id: string; x: number; y: number };

interface GameState {
    players: Record<string, Player>;
    socket: WebSocket | null;
    connect: () => void;
    movePlayer: (x: number, y: number) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
    players: {},
    socket: null,

    connect: () => {
        // Connect to your Bun server
        const ws = new WebSocket('ws://localhost:3000');

        ws.onmessage = (event) => {
            // Bun sends us the updated map state
            const updatedPlayers = JSON.parse(event.data);
            set({ players: updatedPlayers });
        };

        set({ socket: ws });
    },

    movePlayer: (x, y) => {
        const { socket } = get();
        // Send our new coordinates to Bun
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ x, y }));
        }
    }
}));