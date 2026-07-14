import { CGFobject, CGFshader, CGFtexture, CGFappearance } from "../../lib/CGF.js";
import { SubdividedPlane } from "../objects/SubdividedPlane.js";
import { TerrainWalls } from "./TerrainWalls.js";

export class Terrain extends CGFobject {
    constructor(scene) {
        super(scene);

        this.terrainDivisions = 128;
        this.heightScale = 30.0;
        this.terrainScale = 500.0;
        this.heightOffset = -0.5;

        this.noiseMap = new CGFtexture(scene, "textures/noise1.jpg");
        this.noiseMapData = this._loadNoiseMapData("textures/noise1.jpg", 256);
        this.noiseMapDataRocks = this._loadNoiseMapData("textures/noise2.jpg", 256);

        this.plane = new SubdividedPlane(scene, this.terrainDivisions);
        this.infinite = new SubdividedPlane(scene, 10); 
        this.walls = new TerrainWalls(scene, this);

        this.terrainTexture = new CGFtexture(scene, "textures/grass/alive.jpg");
        this.terrainTexture2 = new CGFtexture(scene, "textures/grass/dead.jpg");
        this.trailTexture = new CGFtexture(scene, "textures/grass/dead.jpg");

        this.shader = new CGFshader(scene.gl, "shaders/terrain/terrain.vert", "shaders/terrain/terrain.frag");
        
        this.shader.setUniformsValues({ 
            uHeightScale: this.heightScale,
            uTerrainTexture: 0,
            uTerrainTexture2: 1,
            uTrailTexture: 2,
            uNoiseMap: 3,   
        });

        this.outsideShader = new CGFshader(scene.gl, "shaders/terrain/terrain.vert", "shaders/terrain/terrain.frag");
        this.outsideNoiseMap = new CGFtexture(scene, "textures/noise.jpg");

        this.outsideShader.setUniformsValues({
            uHeightScale: this.heightScale,
            uTerrainTexture: 0,
            uTerrainTexture2: 1,
            uNoiseMap: 2,});

            this.wallsMaterial = new CGFappearance(scene);
            this.wallsMaterial.setTexture(new CGFtexture(scene, "textures/grass/dead.jpg"));
            this.wallsMaterial.setTextureWrap('REPEAT', 'REPEAT');

    }
    
    getElevation(worldX, worldZ) {
        const x = worldX / this.terrainScale;
        const y = -worldZ / this.terrainScale;
    
        let elevation = 0.0;

        elevation += Math.sin(x * 18.0) * Math.cos(y * 15.0) * 0.15;
        elevation += Math.sin(x * 40.0) * Math.cos(y * 35.0) * 0.07;
        elevation += Math.sin(x * 90.0) * Math.cos(y * 80.0) * 0.03;
        elevation += Math.sin((x + y) * 25.0) * 0.05;
        elevation += Math.cos((x * 70.0) - (y * 50.0)) * 0.02;

        const noiseVal = this.getNoiseMapValue(worldX, worldZ);
        
        let t = (noiseVal - 0.15) / (0.25 - 0.15);
        t = Math.max(0.0, Math.min(1.0, t));
        const pathBlend = t * t * (3.0 - 2.0 * t);
        
        elevation *= pathBlend;
    
        return (elevation * this.heightScale) + this.heightOffset;
    }

    _loadNoiseMapData(url, resolution, onLoad) {
        const canvas = document.createElement('canvas');
        canvas.width = resolution;
        canvas.height = resolution;
        const ctx = canvas.getContext('2d');
        const img = new Image();
        const data = { pixels: null, resolution };
        img.onload = () => {
            ctx.drawImage(img, 0, 0, resolution, resolution);
            data.pixels = ctx.getImageData(0, 0, resolution, resolution).data;
            if (onLoad) onLoad();
        };
        img.src = url;
        return data;
    }
    
    getNoiseMapValue(worldX, worldZ) {
        const { pixels, resolution } = this.noiseMapData;
        if (!pixels) return 1.0;
    
        const u = (worldX / this.terrainScale) + 0.5;
        const v = (-worldZ / this.terrainScale) + 0.5;
    
        const px = (u * resolution) - 0.5;
        const py = (v * resolution) - 0.5;
    
        const xi = Math.floor(px);
        const yi = Math.floor(py);
        const tx = px - xi;
        const ty = py - yi;
    
        const getPixel = (x, y) => {
            const cx = Math.max(0, Math.min(x, resolution - 1));
            const cy = Math.max(0, Math.min(y, resolution - 1));
            return pixels[(cy * resolution + cx) * 4] / 255.0;
        };
    
        const c00 = getPixel(xi, yi);
        const c10 = getPixel(xi + 1, yi);
        const c01 = getPixel(xi, yi + 1);
        const c11 = getPixel(xi + 1, yi + 1);
    
        const top = c00 * (1.0 - tx) + c10 * tx;
        const bottom = c01 * (1.0 - tx) + c11 * tx;
        return top * (1.0 - ty) + bottom * ty;
    }

    getNoiseMapValueRocks(worldX, worldZ) {
        const { pixels, resolution } = this.noiseMapDataRocks;
        if (!pixels) return 1.0;
    
        const u = (worldX / this.terrainScale) + 0.5;
        const v = (-worldZ / this.terrainScale) + 0.5;
    
        const xi = Math.floor(Math.min(Math.max(u, 0), 0.9999) * resolution);
        const yi = Math.floor(Math.min(Math.max(v, 0), 0.9999) * resolution);
    
        const idx = (yi * resolution + xi) * 4;
        return pixels[idx] / 255.0;
    }

    display() {
        const ROTATION_ANGLE = -Math.PI / 2;

        this.scene.setActiveShaderSimple(this.shader);

        this.terrainTexture.bind(0);
        this.terrainTexture2.bind(1);
        this.trailTexture.bind(2);
        this.noiseMap.bind(3);

        this.scene.pushMatrix();
        this.scene.translate(0, this.heightOffset, 0);
        this.scene.rotate(ROTATION_ANGLE, 1, 0, 0);
        this.scene.scale(this.terrainScale, this.terrainScale, 1);
        this.plane.display();
        this.scene.popMatrix();

        this.scene.setActiveShaderSimple(this.scene.defaultShader);

        this.scene.pushMatrix();
        this.wallsMaterial.apply();
        this.walls.display();
        this.scene.popMatrix();

        this.scene.setActiveShaderSimple(this.outsideShader);

        this.terrainTexture.bind(0);
        this.terrainTexture2.bind(1);
        this.outsideNoiseMap.bind(2);

        this.scene.pushMatrix();
        this.scene.translate(0, -10, 0);
        this.scene.rotate(ROTATION_ANGLE, 1, 0, 0);
        this.scene.scale(3000.0, 3000.0, 1);
        this.infinite.display();
        this.scene.popMatrix();

        this.scene.setActiveShaderSimple(this.scene.defaultShader);
    }
}