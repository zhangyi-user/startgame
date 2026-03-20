class ResourceLoader {
    constructor() {
        this.resources = new Map();
        this.loading = false;
        this.progress = 0;
        this.total = 0;
        this.loaded = 0;
        
        this.onProgress = null;
        this.onComplete = null;
        this.onError = null;
    }
    
    async loadManifest(manifest) {
        this.loading = true;
        this.progress = 0;
        this.total = manifest.length;
        this.loaded = 0;
        
        const promises = manifest.map(item => this.loadResource(item));
        
        try {
            await Promise.all(promises);
            this.loading = false;
            
            if (this.onComplete) {
                this.onComplete(this.resources);
            }
            
            return this.resources;
        } catch (error) {
            this.loading = false;
            
            if (this.onError) {
                this.onError(error);
            }
            
            throw error;
        }
    }
    
    async loadResource(item) {
        try {
            let resource;
            
            switch (item.type) {
                case 'image':
                    resource = await this.loadImage(item.src);
                    break;
                case 'audio':
                    resource = await this.loadAudio(item.src);
                    break;
                case 'json':
                    resource = await this.loadJSON(item.src);
                    break;
                case 'text':
                    resource = await this.loadText(item.src);
                    break;
                default:
                    throw new Error(`未知资源类型: ${item.type}`);
            }
            
            this.resources.set(item.id, resource);
            this.loaded++;
            this.progress = this.loaded / this.total;
            
            if (this.onProgress) {
                this.onProgress(this.progress, item.id);
            }
            
            return resource;
        } catch (error) {
            console.warn(`加载资源失败 ${item.id}:`, error);
            this.loaded++;
            this.progress = this.loaded / this.total;
            
            if (this.onProgress) {
                this.onProgress(this.progress, item.id);
            }
            
            return null;
        }
    }
    
    loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error(`图片加载失败: ${src}`));
            
            img.src = src;
        });
    }
    
    loadAudio(src) {
        return new Promise((resolve, reject) => {
            const audio = new Audio();
            
            audio.oncanplaythrough = () => resolve(audio);
            audio.onerror = () => reject(new Error(`音频加载失败: ${src}`));
            
            audio.src = src;
            audio.load();
        });
    }
    
    async loadJSON(src) {
        const response = await fetch(src);
        if (!response.ok) {
            throw new Error(`JSON加载失败: ${src}`);
        }
        return response.json();
    }
    
    async loadText(src) {
        const response = await fetch(src);
        if (!response.ok) {
            throw new Error(`文本加载失败: ${src}`);
        }
        return response.text();
    }
    
    get(id) {
        return this.resources.get(id);
    }
    
    has(id) {
        return this.resources.has(id);
    }
    
    clear() {
        this.resources.clear();
    }
    
    dispose() {
        this.resources.forEach((resource, id) => {
            if (resource instanceof HTMLImageElement) {
                resource.src = '';
            } else if (resource instanceof HTMLAudioElement) {
                resource.src = '';
            }
        });
        this.clear();
    }
}

export default ResourceLoader;