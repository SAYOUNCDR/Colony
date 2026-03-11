// server.ts
type Player = { id: string; x: number; y: number };
const players = new Map<string, Player>();

Bun.serve<{ id: string }>({
    port: 3000,
    fetch(req, server) {
        // Upgrade the HTTP request to a WebSocket connection
        const id = crypto.randomUUID();
        if (server.upgrade(req, { data: { id } })) return;
        return new Response("Metaverse server running!");
    },
    websocket: {
        // 1. When a player connects
        open(ws) {
            players.set(ws.data.id, { id: ws.data.id, x: 0, y: 0 });
            ws.subscribe("map-room");
            console.log(`Player ${ws.data.id} joined.`);

            // Broadcast the current player list to everyone
            const gameState = JSON.stringify(Object.fromEntries(players));
            ws.publish("map-room", gameState);
            ws.send(gameState);
        },

        // 2. When a player moves
        message(ws, message) {
            const { x, y } = JSON.parse(message as string);
            const player = players.get(ws.data.id);

            if (player) {
                player.x = x;
                player.y = y;

                // Blast the updated map state to everyone in the room
                const gameState = JSON.stringify(Object.fromEntries(players));
                ws.publish("map-room", gameState);
                ws.send(gameState); // Send to the moving player too
            }
        },

        // 3. When a player leaves
        close(ws) {
            players.delete(ws.data.id);
            ws.publish("map-room", JSON.stringify(Object.fromEntries(players)));
            console.log(`Player ${ws.data.id} disconnected.`);
        },
    },
});

console.log("🚀 Server blazing on ws://localhost:3000");