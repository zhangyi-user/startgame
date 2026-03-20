import GameObject from '../core/GameObject.js';

class Player extends GameObject {
    constructor(x, y, width, height) {
        super(x, y, width, height);
        this.speed = 300;
        this.health = 100;
        this.maxHealth = 100;
        this.invincible = false;
        this.invincibleTimer = 0;
        this.invincibleDuration = 1.5;
        
        this.setRectCollider(width - 16, height - 16, 8, 8);
    }
    
    start() {
        this.input = this.game.input;
    }
    
    update(dt) {
        const inputX = this.input.getAxis(true);
        const inputY = this.input.getAxis(false);
        
        if (inputX !== 0 || inputY !== 0) {
            const length = Math.sqrt(inputX * inputX + inputY * inputY);
            this.vx = (inputX / length) * this.speed;
            this.vy = (inputY / length) * this.speed;
        } else {
            this.vx = 0;
            this.vy = 0;
        }
        
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        
        this.x = Math.max(0, Math.min(this.x, 1280 - this.width));
        this.y = Math.max(0, Math.min(this.y, 720 - this.height));
        
        if (this.invincible) {
            this.invincibleTimer -= dt;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
        }
    }
    
    render(ctx, alpha) {
        if (this.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        ctx.fillStyle = '#e94560';
        ctx.beginPath();
        ctx.roundRect(this.x, this.y, this.width, this.height, 8);
        ctx.fill();
        
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        ctx.roundRect(this.x + 8, this.y + 8, this.width - 16, this.height - 16, 4);
        ctx.fill();
        
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(this.x + 20, this.y + 24, 6, 0, Math.PI * 2);
        ctx.arc(this.x + 44, this.y + 24, 6, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#1a1a2e';
        ctx.beginPath();
        ctx.arc(this.x + 22, this.y + 24, 3, 0, Math.PI * 2);
        ctx.arc(this.x + 46, this.y + 24, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.globalAlpha = 1;
        
        this.renderHealthBar(ctx);
    }
    
    renderHealthBar(ctx) {
        const barWidth = 60;
        const barHeight = 6;
        const barX = this.x + (this.width - barWidth) / 2;
        const barY = this.y - 15;
        
        ctx.fillStyle = '#333';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = healthPercent > 0.5 ? '#4ade80' : healthPercent > 0.25 ? '#fbbf24' : '#ef4444';
        ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);
        
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }
    
    takeDamage(damage) {
        if (this.invincible) return;
        
        this.health -= damage;
        this.invincible = true;
        this.invincibleTimer = this.invincibleDuration;
        
        if (this.health <= 0) {
            this.health = 0;
            this.game.gameOver();
        }
    }
    
    onCollision(other) {
        if (other.constructor.name === 'Enemy') {
            this.takeDamage(20);
        }
    }
}

export default Player;