import { CGFobject } from "../../lib/CGF.js";

export class TerrainWalls extends CGFobject {
    constructor(scene, terrain) {
        super(scene);
        this.terrain = terrain;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const divs = this.terrain.terrainDivisions;
        const size = this.terrain.terrainScale;
        const half = size / 2.0;
        const bottomY = -25.0;

        let index = 0;

        const addWallSegment = (x1, z1, x2, z2, u1, u2) => {
            const y1 = this.terrain.getElevation(x1, z1);
            const y2 = this.terrain.getElevation(x2, z2);

            const uvScale = 12.5; 
            const v1 = y1 / uvScale;
            const v2 = y2 / uvScale;
            const vBottom = bottomY / uvScale;

            this.vertices.push(x1, y1, z1);
            this.texCoords.push(u1, v1);

            this.vertices.push(x1, bottomY, z1);
            this.texCoords.push(u1, vBottom);

            this.vertices.push(x2, y2, z2);
            this.texCoords.push(u2, v2);

            this.vertices.push(x2, bottomY, z2);
            this.texCoords.push(u2, vBottom);

            const dx = x2 - x1;
            const dz = z2 - z1;
            const len = Math.sqrt(dz * dz + dx * dx);
            const normX = dz / len;
            const normZ = -dx / len;

            this.normals.push(normX, 0, normZ);
            this.normals.push(normX, 0, normZ);
            this.normals.push(normX, 0, normZ);
            this.normals.push(normX, 0, normZ);

            this.indices.push(index, index + 2, index + 1);
            this.indices.push(index + 1, index + 2, index + 3);

            index += 4;
        };

        const step = size / divs;

        for (let i = 0; i < divs; i++) {
            addWallSegment(-half + i * step, -half, -half + (i + 1) * step, -half, i, i + 1);
        }
        for (let i = 0; i < divs; i++) {
            addWallSegment(half, -half + i * step, half, -half + (i + 1) * step, i, i + 1);
        }
        for (let i = 0; i < divs; i++) {
            addWallSegment(half - i * step, half, half - (i + 1) * step, half, i, i + 1);
        }
        for (let i = 0; i < divs; i++) {
            addWallSegment(-half, half - i * step, -half, half - (i + 1) * step, i, i + 1);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}