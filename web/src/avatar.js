

class Avatar extends GameObject {
    
    constructor(posX, posY, width, height, spriteDirectory, defaultSpeed = 5) {
        let spriteMap = new Map([
            ["idle_down", {
                src: "./assets/sprites-upscaled/" + spriteDirectory + "/idle_down.png", 
                frames: 1,
                frameDuration: 1
            }],
            ["idle_up", {
                src: "./assets/sprites-upscaled/" + spriteDirectory + "/idle_up.png", 
                frames: 1,
                frameDuration: 1
            }],
            ["idle_left", {
                src: "./assets/sprites-upscaled/" + spriteDirectory + "/idle_left.png", 
                frames: 1,
                frameDuration: 1
            }],
            ["idle_right", {
                src: "./assets/sprites-upscaled/" + spriteDirectory + "/idle_right.png", 
                frames: 1,
                frameDuration: 1
            }],
            ["walk_down", {
                src: "./assets/sprites-upscaled/" + spriteDirectory + "/walk_down.png", 
                frames: 4,
                frameDuration: 15
            }],
            ["walk_up", {
                src: "./assets/sprites-upscaled/" + spriteDirectory + "/walk_up.png", 
                frames: 4,
                frameDuration: 15
            }],
            ["walk_left", {
                src: "./assets/sprites-upscaled/" + spriteDirectory + "/walk_left.png", 
                frames: 4,
                frameDuration: 15
            }],
            ["walk_right", {
                src: "./assets/sprites-upscaled/" + spriteDirectory + "/walk_right.png", 
                frames: 4,
                frameDuration: 15
            }]
        ]);

        super(posX, posY, width, height, spriteMap);

        this.movementSpeed = defaultSpeed;
        this.movementX = 0;   // -1, 0, 1
        this.movementY = 0;   // -1, 0, 1 

        this.facingDirection = "down";
    }

    update() {
        let velMag = Math.sqrt(this.movementX * this.movementX + this.movementY * this.movementY);
        if(velMag == 0) {
            this.velX = 0;
            this.velY = 0;

            this.changeSprite("idle_" + this.facingDirection);
        }
        else {
            if(this.movementY != 0) this.facingDirection = this.movementY < 0 ? "up" : "down";
            if(this.movementX != 0) this.facingDirection = this.movementX < 0 ? "left" : "right";

            this.velX = this.movementSpeed * this.movementX / velMag;
            this.velY = this.movementSpeed * this.movementY / velMag;

            this.changeSprite("walk_" + this.facingDirection);
        }
        
        super.update();
    }
}