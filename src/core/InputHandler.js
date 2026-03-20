class InputHandler {
    constructor() {
        this.keys = new Map();
        this.keyDownListeners = new Map();
        this.keyUpListeners = new Map();
        this.mouse = {
            x: 0,
            y: 0,
            worldX: 0,
            worldY: 0,
            buttons: new Map(),
            isDown: false
        };
        this.mouseDownListeners = [];
        this.mouseUpListeners = [];
        this.mouseMoveListeners = [];
        
        this.init();
    }
    
    init() {
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
        window.addEventListener('keyup', (e) => this.handleKeyUp(e));
        window.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        window.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        window.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    
    handleKeyDown(e) {
        if (!this.keys.has(e.code) || !this.keys.get(e.code)) {
            this.keys.set(e.code, true);
            this.triggerKeyDown(e.code, e);
        }
    }
    
    handleKeyUp(e) {
        this.keys.set(e.code, false);
        this.triggerKeyUp(e.code, e);
    }
    
    handleMouseDown(e) {
        this.mouse.buttons.set(e.button, true);
        this.mouse.isDown = true;
        this.updateMousePosition(e);
        this.triggerMouseDown(e);
    }
    
    handleMouseUp(e) {
        this.mouse.buttons.set(e.button, false);
        this.mouse.isDown = false;
        this.updateMousePosition(e);
        this.triggerMouseUp(e);
    }
    
    handleMouseMove(e) {
        this.updateMousePosition(e);
        this.triggerMouseMove(e);
    }
    
    updateMousePosition(e) {
        const canvas = document.getElementById('game-canvas');
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        this.mouse.x = e.clientX - rect.left;
        this.mouse.y = e.clientY - rect.top;
        this.mouse.worldX = this.mouse.x * scaleX;
        this.mouse.worldY = this.mouse.y * scaleY;
    }
    
    isKeyPressed(keyCode) {
        return this.keys.get(keyCode) || false;
    }
    
    isMousePressed(button = 0) {
        return this.mouse.buttons.get(button) || false;
    }
    
    onKeyDown(keyCode, callback) {
        if (!this.keyDownListeners.has(keyCode)) {
            this.keyDownListeners.set(keyCode, []);
        }
        this.keyDownListeners.get(keyCode).push(callback);
    }
    
    onKeyUp(keyCode, callback) {
        if (!this.keyUpListeners.has(keyCode)) {
            this.keyUpListeners.set(keyCode, []);
        }
        this.keyUpListeners.get(keyCode).push(callback);
    }
    
    onMouseDown(callback) {
        this.mouseDownListeners.push(callback);
    }
    
    onMouseUp(callback) {
        this.mouseUpListeners.push(callback);
    }
    
    onMouseMove(callback) {
        this.mouseMoveListeners.push(callback);
    }
    
    triggerKeyDown(keyCode, event) {
        const listeners = this.keyDownListeners.get(keyCode);
        if (listeners) {
            listeners.forEach(callback => callback(event));
        }
    }
    
    triggerKeyUp(keyCode, event) {
        const listeners = this.keyUpListeners.get(keyCode);
        if (listeners) {
            listeners.forEach(callback => callback(event));
        }
    }
    
    triggerMouseDown(event) {
        this.mouseDownListeners.forEach(callback => callback(this.mouse, event));
    }
    
    triggerMouseUp(event) {
        this.mouseUpListeners.forEach(callback => callback(this.mouse, event));
    }
    
    triggerMouseMove(event) {
        this.mouseMoveListeners.forEach(callback => callback(this.mouse, event));
    }
    
    removeKeyDownListener(keyCode, callback) {
        const listeners = this.keyDownListeners.get(keyCode);
        if (listeners) {
            const index = listeners.indexOf(callback);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        }
    }
    
    removeKeyUpListener(keyCode, callback) {
        const listeners = this.keyUpListeners.get(keyCode);
        if (listeners) {
            const index = listeners.indexOf(callback);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        }
    }
    
    getAxis(horizontal = true) {
        let value = 0;
        
        if (horizontal) {
            if (this.isKeyPressed('KeyA') || this.isKeyPressed('ArrowLeft')) value -= 1;
            if (this.isKeyPressed('KeyD') || this.isKeyPressed('ArrowRight')) value += 1;
        } else {
            if (this.isKeyPressed('KeyW') || this.isKeyPressed('ArrowUp')) value -= 1;
            if (this.isKeyPressed('KeyS') || this.isKeyPressed('ArrowDown')) value += 1;
        }
        
        return value;
    }
}

export default InputHandler;