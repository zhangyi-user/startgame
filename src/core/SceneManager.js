class SceneManager {
    constructor() {
        this.scenes = new Map();
        this.currentScene = null;
    }
    
    registerScene(name, sceneClass) {
        this.scenes.set(name, sceneClass);
    }
    
    getScene(name) {
        const SceneClass = this.scenes.get(name);
        if (!SceneClass) {
            console.warn(`场景不存在: ${name}`);
            return null;
        }
        return new SceneClass();
    }
    
    removeScene(name) {
        this.scenes.delete(name);
    }
    
    clear() {
        this.scenes.clear();
    }
}

export default SceneManager;