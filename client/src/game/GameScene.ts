import Phaser from 'phaser';
import { useGameStore } from '../store/useGameStore';

export class GameScene extends Phaser.Scene {
    private playerSprites: Record<string, Phaser.GameObjects.Rectangle> = {};
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;

    constructor() {
        super('GameScene');
    }

    create() {
        // For now, let's just make a green grass background
        this.cameras.main.setBackgroundColor('#4ade80');

        if (this.input.keyboard) {
            this.cursors = this.input.keyboard.createCursorKeys();
        }
    }

    private playerPosition: { x: number; y: number } = { x: 0, y: 0 };

    update() {
        const store = useGameStore.getState();
        const players = store.players;
        const speed = 5;

        // 1. Handle Local Movement (Arrow Keys)
        let moved = false;

        if (this.cursors.left.isDown) { this.playerPosition.x -= speed; moved = true; }
        if (this.cursors.right.isDown) { this.playerPosition.x += speed; moved = true; }
        if (this.cursors.up.isDown) { this.playerPosition.y -= speed; moved = true; }
        if (this.cursors.down.isDown) { this.playerPosition.y += speed; moved = true; }

        // If we moved, tell the Bun server via Zustand
        if (moved) {
            store.movePlayer(this.playerPosition.x, this.playerPosition.y); 
        }

        // 2. Sync Sprites with Bun Server State
        // Create new players if they joined
        Object.keys(players).forEach(id => {
            if (!this.playerSprites[id]) {
                // Spawn a red square for a new player
                this.playerSprites[id] = this.add.rectangle(players[id].x, players[id].y, 32, 32, 0xff0000);
            } else {
                // Update existing player position smoothly
                this.playerSprites[id].x = players[id].x;
                this.playerSprites[id].y = players[id].y;
            }
        });

        // Remove disconnected players
        Object.keys(this.playerSprites).forEach(id => {
            if (!players[id]) {
                this.playerSprites[id].destroy();
                delete this.playerSprites[id];
            }
        });
    }
}