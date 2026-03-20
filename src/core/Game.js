class Game {
    constructor(options) {
        this.canvas = options.canvas;
        this.ctx = options.ctx;
        this.input = options.input;
        this.resources = options.resources;
        this.scenes = options.scenes;
        this.config = options.config;
        
        this.isRunning = false;
        this.isPaused = false;
        this.lastTime = 0;
        this.deltaTime = 0;
        this.accumulator = 0;
        this.fixedTimeStep = 1000 / 60;
        
        this.score = 0;
        this.gameObjects = [];
        this.currentScene = null;
        
        this.onUpdate = null;
        this.onRender = null;
        
        this.init();
    }
    
    init() {
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.imageSmoothingQuality = 'high';
    }
    
    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.isPaused = false;
        this.lastTime = performance.now();
        
        this.loadScene('main');
        this.gameLoop();
    }
    
    stop() {
        this.isRunning = false;
    }
    
    pause() {
        this.isPaused = true;
    }
    
    resume() {
        if (!this.isPaused) return;
        
        this.isPaused = false;
        this.lastTime = performance.now();
        this.gameLoop();
    }
    
    restart() {
        this.score = 0;
        this.gameObjects = [];
        this.stop();
        this.start();
    }
    
    gameLoop(currentTime = 0) {
        if (!this.isRunning) return;
        
        if (this.isPaused) return;
        
        requestAnimationFrame((time) => this.gameLoop(time));
        
        this.deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        if (this.deltaTime > 1000) {
            this.deltaTime = 1000;
        }
        
        this.accumulator += this.deltaTime;
        
        while (this.accumulator >= this.fixedTimeStep) {
            this.fixedUpdate(this.fixedTimeStep);
            this.accumulator -= this.fixedTimeStep;
        }
        
        const alpha = this.accumulator / this.fixedTimeStep;
        this.update(this.deltaTime);
        this.render(alpha);
        
        if (this.onUpdate) {
            this.onUpdate(this.deltaTime);
        }
    }
    
    fixedUpdate(deltaTime) {
        const dt = deltaTime / 1000;
        
        for (const obj of this.gameObjects) {
            if (obj.active && obj.fixedUpdate) {
                obj.fixedUpdate(dt);
            }
        }
        
        this.checkCollisions();
    }
    
    update(deltaTime) {
        const dt = deltaTime / 1000;
        
        for (const obj of this.gameObjects) {
            if (obj.active && obj.update) {
                obj.update(dt);
            }
        }
        
        if (this.currentScene && this.currentScene.update) {
            this.currentScene.update(dt);
        }
    }
    
    render(alpha) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.currentScene && this.currentScene.render) {
            this.currentScene.render(this.ctx, alpha);
        }
        
        const sortedObjects = [...this.gameObjects].sort((a, b) => a.zIndex - b.zIndex);
        
        for (const obj of sortedObjects) {
            if (obj.active && obj.render) {
                obj.render(this.ctx, alpha);
            }
        }
        
        if (this.onRender) {
            this.onRender(this.ctx, alpha);
        }
    }
    
    checkCollisions() {
        const colliders = this.gameObjects.filter(obj => obj.active && obj.collider);
        
        for (let i = 0; i < colliders.length; i++) {
            for (let j = i + 1; j < colliders.length; j++) {
                const a = colliders[i];
                const b = colliders[j];
                
                if (this.checkCollision(a, b)) {
                    if (a.onCollision) a.onCollision(b);
                    if (b.onCollision) b.onCollision(a);
                }
            }
        }
    }
    
    checkCollision(a, b) {
        const colliderA = a.collider;
        const colliderB = b.collider;
        
        if (colliderA.type === 'rect' && colliderB.type === 'rect') {
            return (
                a.x + colliderA.offsetX < b.x + colliderB.offsetX + colliderB.width &&
                a.x + colliderA.offsetX + colliderA.width > b.x + colliderB.offsetX &&
                a.y + colliderA.offsetY < b.y + colliderB.offsetY + colliderB.height &&
                a.y + colliderA.offsetY + colliderA.height > b.y + colliderB.offsetY
            );
        }
        
        if (colliderA.type === 'circle' && colliderB.type === 'circle') {
            const dx = (a.x + colliderA.offsetX) - (b.x + colliderB.offsetX);
            const dy = (a.y + colliderA.offsetY) - (b.y + colliderB.offsetY);
            const distance = Math.sqrt(dx * dx + dy * dy);
            return distance < colliderA.radius + colliderB.radius;
        }
        
        return false;
    }
    
    addGameObject(obj) {
        if (!obj.zIndex) obj.zIndex = 0;
        if (obj.active === undefined) obj.active = true;
        
        this.gameObjects.push(obj);
        
        if (obj.start) {
            obj.start();
        }
    }
    
    removeGameObject(obj) {
        const index = this.gameObjects.indexOf(obj);
        if (index > -1) {
            this.gameObjects.splice(index, 1);
        }
    }
    
    loadScene(sceneName) {
        this.gameObjects = [];
        this.currentScene = this.scenes.getScene(sceneName);
        
        if (this.currentScene) {
            this.currentScene.init(this);
        }
    }
    
    addScore(points) {
        this.score += points;
        document.getElementById('score-display').textContent = this.score;
    }
    
    gameOver() {
        this.stop();
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('gameover-screen').classList.add('active');
    }
}

export default Game;