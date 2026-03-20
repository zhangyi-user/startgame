import GameObject from '../core/GameObject.js';
import Player from '../objects/Player.js';
import Enemy from '../objects/Enemy.js';

class MainScene {
    constructor() {
        this.game = null;
        this.background = null;
        this.spawnTimer = 0;
        this.spawnInterval = 2;
    }
    
    init(game) {
        this.game = game;
        
        this.createBackground();
        this.createPlayer();
        this.spawnEnemy();
    }
    
    createBackground() {
        const bg = new GameObject(0, 0, 1280, 720);
        bg.zIndex = -100;
        
        bg.render = (ctx) => {
            const gradient = ctx.createLinearGradient(0, 0, 0, 720);
            gradient.addColorStop(0, '#1a1a2e');
            gradient.addColorStop(0.5, '#16213e');
            gradient.addColorStop(1, '#0f3460');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, 1280, 720);
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            for (let i = 0; i < 50; i++) {
                const x = (i * 73) % 1280;
                const y = (i * 47) % 720;
                const size = (i % 3) + 1;
                ctx.beginPath();
                ctx.arc(x, y, size, 0, Math.PI * 2);
                ctx.fill();
            }
        };
        
        this.game.addGameObject(bg);
    }
    
    createPlayer() {
        const player = new Player(640 - 32, 360 - 32, 64, 64);
        player.game = this.game;
        this.game.addGameObject(player);
    }
    
    spawnEnemy() {
        const side = Math.floor(Math.random() * 4);
        let x, y;
        
        switch (side) {
            case 0:
                x = Math.random() * 1280;
                y = -50;
                break;
            case 1:
                x = 1280 + 50;
                y = Math.random() * 720;
                break;
            case 2:
                x = Math.random() * 1280;
                y = 720 + 50;
                break;
            case 3:
                x = -50;
                y = Math.random() * 720;
                break;
        }
        
        const enemy = new Enemy(x, y, 48, 48);
        enemy.game = this.game;
        this.game.addGameObject(enemy);
    }
    
    update(dt) {
        this.spawnTimer += dt;
        
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnTimer = 0;
            this.spawnEnemy();
            
            this.spawnInterval = Math.max(0.5, this.spawnInterval - 0.05);
        }
    }
    
    render(ctx, alpha) {
    }
}

export default MainScene;