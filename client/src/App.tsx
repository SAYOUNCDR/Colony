import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { GameScene } from '@/game/GameScene';
import { useGameStore } from '@/store/useGameStore';
// Import a shadcn button (assuming you ran the shadcn init)
// import { Button } from "@/components/ui/button" 

export default function App() {
  const gameRef = useRef<Phaser.Game | null>(null);
  const connect = useGameStore(state => state.connect);
  const players = useGameStore(state => state.players);

  useEffect(() => {
    // 1. Connect to Bun WebSockets
    connect();

    // 2. Initialize Phaser Game
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: window.innerWidth,
      height: window.innerHeight,
      parent: 'phaser-container', // Attaches to the div below
      scene: [GameScene],
    };

    gameRef.current = new Phaser.Game(config);

    // Cleanup on unmount
    return () => {
      gameRef.current?.destroy(true);
    };
  }, [connect]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black">
      {/* The Game Canvas */}
      <div id="phaser-container" className="absolute inset-0 z-0" />

      {/* The React UI Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-6">

        {/* Top Header */}
        <header className="pointer-events-auto bg-white/10 backdrop-blur-md text-white p-4 rounded-xl border border-white/20 shadow-lg w-max">
          <h1 className="text-xl font-bold tracking-tight">My Metaverse</h1>
          <p className="text-sm opacity-80">Players Online: {Object.keys(players).length}</p>
        </header>

        {/* Bottom Chat / Toolbar Area */}
        <div className="pointer-events-auto flex gap-4">
          {/* You can drop your shadcn components here later */}
          <div className="bg-white p-4 rounded-xl shadow-lg h-32 w-80">
            <p className="font-semibold text-gray-800">Chat Overlay</p>
            <p className="text-sm text-gray-500 mt-2">Connecting people soon...</p>
          </div>
        </div>

      </div>
    </div>
  );
}