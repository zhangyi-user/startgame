import GameObject from '../core/GameObject.js';

class Enemy extends GameObject {
    constructor(x, y, width, height) {
        super(x, y, width, height);
        this.speed = 100 + Math.random() * 50;
        this.damage = 20;
        this.target = null;
        
        this.setRectCollider(width - 8, height - 8, 4, 4);
    }
    
    start() {
        this.findPlayer();
    }
    
    findPlayer() {
        for (const obj of this.game.gameObjects) {
            if (obj.constructor.name === 'Player') {
                this.target = obj;
                break;
            }
        }
    }
    
    update(dt) {
        if (!this.target || !this.target.active) {
            this.findPlayer();
            return;
        }
        
        const dx = this.target.centerX - this.centerX;
        const dy = this.target.centerY - this.centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            this.vx = (dx / distance) * this.speed;
            this.vy = (dy / distance) * this.speed;
        }
        
        this.x += this.vx * dt;
        this.y += this.vy * dt;
    }
    
    render(ctx, alpha) {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x + this.width, this.y + this.height);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y + 10);
        ctx.lineTo(this.x + this.width - 10, this.y + this.height - 8);
        ctx.lineTo(this.x + 10, this.y + this.height - 8);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = '#1a1a2e';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2 + 5, 5, 0, Math.PI * 2);
        ctx.fill();
    }
    
    onCollision(other) {
        if (other.constructor.name === 'Player') {
            this.destroy();
            this.game.addScore(10);
        }
    }
}

export default Enemy;