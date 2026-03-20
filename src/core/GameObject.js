class GameObject {
    constructor(x = 0, y = 0, width = 0, height = 0) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.zIndex = 0;
        this.active = true;
        this.visible = true;
        
        this.vx = 0;
        this.vy = 0;
        this.speed = 0;
        
        this.collider = null;
        this.game = null;
    }
    
    start() {
    }
    
    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
    }
    
    fixedUpdate(dt) {
    }
    
    render(ctx, alpha) {
    }
    
    setCollider(type, options = {}) {
        this.collider = {
            type: type,
            offsetX: options.offsetX || 0,
            offsetY: options.offsetY || 0,
            ...options
        };
    }
    
    setRectCollider(width, height, offsetX = 0, offsetY = 0) {
        this.setCollider('rect', {
            width: width,
            height: height,
            offsetX: offsetX,
            offsetY: offsetY
        });
    }
    
    setCircleCollider(radius, offsetX = 0, offsetY = 0) {
        this.setCollider('circle', {
            radius: radius,
            offsetX: offsetX,
            offsetY: offsetY
        });
    }
    
    onCollision(other) {
    }
    
    destroy() {
        if (this.game) {
            this.game.removeGameObject(this);
        }
    }
    
    get centerX() {
        return this.x + this.width / 2;
    }
    
    get centerY() {
        return this.y + this.height / 2;
    }
    
    get left() {
        return this.x;
    }
    
    get right() {
        return this.x + this.width;
    }
    
    get top() {
        return this.y;
    }
    
    get bottom() {
        return this.y + this.height;
    }
}

export default GameObject;