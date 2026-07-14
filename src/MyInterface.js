import {CGFinterface, dat} from '../lib/CGF.js';

/**
* MyInterface
* @constructor
*/
export class MyInterface extends CGFinterface {
    constructor() {
        super();
    }

    initKeys() {
            // create reference from the scene to the GUI
            this.scene.gui=this;

            // disable the processKeyboard function
            this.processKeyboard=function(){};

            // create a named array to store which keys are being pressed
            this.activeKeys={};
    }

    processKeyDown(event) {
            // called when a key is pressed down
            // mark it as active in the array
            this.activeKeys[event.code]=true;

    }

    processKeyUp(event) {
            // called when a key is released, mark it as inactive in the array
            this.activeKeys[event.code]=false;

    }

    isKeyPressed(keyCode) {
            // returns true if a key is marked as pressed, false otherwise
            return this.activeKeys[keyCode] || false;

    }

    init(application) {
        // call CGFinterface init
        super.init(application);
        
        // init GUI. For more information on the methods, check:
        // https://github.com/dataarts/dat.gui/blob/master/API.md
        this.gui = new dat.GUI();

        //Checkbox element in GUI
        //Slider element in GUI
        this.gui.add(this.scene, 'fps').name('FPS').listen();
        
        this.gui.add(this.scene.wagon, 'score').name('Score').listen();
        this.gui.add(this.scene.wagon, 'highScore').name('High Score').listen();
        this.gui.add(this.scene.wagon, 'hayBaleCount').name('Bales Collected').listen();
        this.gui.add(this.scene.wagon, 'totalBalesDelivered').name('Bales Delivered').listen();

        this.gui.add(this.scene.wagon, 'invincible').name('Invincible Mode');
        this.gui.add(this.scene.wagon, 'reset').name('Restart Game');
        this.initKeys();

        return true;
    }
}