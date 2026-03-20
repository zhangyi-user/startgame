import Game from './core/Game.js';
import InputHandler from './core/InputHandler.js';
import ResourceLoader from './core/ResourceLoader.js';
import SceneManager from './core/SceneManager.js';

const CONFIG = {
    CANVAS_WIDTH: 1280,
    CANVAS_HEIGHT: 720,
    TARGET_FPS: 60,
    DEBUG_MODE: true
};

class App {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.game = null;
        this.input = null;
        this.resources = null;
        this.scenes = null;
        
        this.init();
    }
    
    async init() {
        this.setupCanvas();
        this.setupCoreSystems();
        await this.loadResources();
        this.setupUI();
        this.startGame();
    }
    
    setupCanvas() {
        this.canvas.width = CONFIG.CANVAS_WIDTH;
        this.canvas.height = CONFIG.CANVAS_HEIGHT;
        
        const resize = () => {
            const container = document.getElementById('game-container');
            const rect = container.getBoundingClientRect();
            const scale = Math.min(
                rect.width / CONFIG.CANVAS_WIDTH,
                rect.height / CONFIG.CANVAS_HEIGHT
            );
            this.canvas.style.transform = `scale(${scale})`;
            this.canvas.style.transformOrigin = 'center center';
        };
        
        window.addEventListener('resize', resize);
        resize();
    }
    
    setupCoreSystems() {
        this.input = new InputHandler();
        this.resources = new ResourceLoader();
        this.scenes = new SceneManager();
        
        this.registerScenes();
        
        this.game = new Game({
            canvas: this.canvas,
            ctx: this.ctx,
            input: this.input,
            resources: this.resources,
            scenes: this.scenes,
            config: CONFIG
        });
    }
    
    registerScenes() {
        import('./scenes/MainScene.js').then(module => {
            this.scenes.registerScene('main', module.default);
        });
    }
    
    async loadResources() {
        const loadingScreen = document.getElementById('loading-screen');
        const progressFill = document.getElementById('progress-fill');
        
        this.resources.onProgress = (progress) => {
            progressFill.style.width = `${progress * 100}%`;
        };
        
        try {
            await this.resources.loadManifest([
                { id: 'player', type: 'image', src: 'https://picsum.photos/64/64' },
                { id: 'enemy', type: 'image', src: 'https://picsum.photos/48/48' },
                { id: 'background', type: 'image', src: 'https://picsum.photos/1280/720' }
            ]);
        } catch (error) {
            console.warn('部分资源加载失败，使用默认资源:', error);
        }
        
        loadingScreen.classList.remove('active');
    }
    
    setupUI() {
        document.getElementById('resume-btn').addEventListener('click', () => {
            this.game.resume();
            document.getElementById('pause-screen').classList.remove('active');
        });
        
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.game.restart();
            document.getElementById('pause-screen').classList.remove('active');
        });
        
        document.getElementById('retry-btn').addEventListener('click', () => {
            this.game.restart();
            document.getElementById('gameover-screen').classList.remove('active');
        });
        
        this.input.onKeyDown('Escape', () => {
            if (this.game.isRunning) {
                this.game.pause();
                document.getElementById('pause-screen').classList.add('active');
            }
        });
    }
    
    startGame() {
        this.game.start();
        
        if (CONFIG.DEBUG_MODE) {
            this.setupDebugTools();
        }
    }
    
    setupDebugTools() {
        const fpsDisplay = document.getElementById('fps-display');
        
        this.game.onUpdate = (deltaTime) => {
            const fps = Math.round(1000 / deltaTime);
            fpsDisplay.textContent = fps;
        };
        
        window.game = this.game;
        window.input = this.input;
        window.resources = this.resources;
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new App();
});