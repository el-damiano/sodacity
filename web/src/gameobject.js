class GameObject {
    /*
        spriteMap: [ ... {src, frames, frameDuration} ... ]
        colliderBox: {relX, relY, width, height}
    */
    constructor(posX, posY, width, height, spriteMap, colliderBox = undefined) {
        this.posX = posX;
        this.posY = posY;
        this.width = width;
        this.height = height;
        this.spriteMap = spriteMap;

        this.spriteMap.forEach((sprite) => {
            sprite.image = new Image();
            sprite.image.addEventListener("load", () => {
                sprite.loaded = true;
            });
            sprite.image.src = sprite.src;
        });

        this.currentSprite = this.spriteMap.keys().next().value;    // Set to "first" value in spriteMap
        this.spriteFrame = 0;

        this.velX = 0;
        this.velY = 0;

        this.colliderBox = colliderBox;
    }

    update() {
        this.posX += this.velX;
        this.posY += this.velY;
    }

    render() {
        let sprite = this.spriteMap.get(this.currentSprite);
        if(!sprite.loaded) return;

        let sprWidth = sprite.image.width / sprite.frames, sprHeight = sprite.image.height;
        let xOffset = (Math.floor(this.spriteFrame / sprite.frameDuration) % sprite.frames) * sprWidth;

        ctx.drawImage(sprite.image, xOffset, 0, sprWidth, sprHeight, this.posX, this.posY, this.width, this.height);
        this.spriteFrame++;
    }

    changeSprite(sprite) {
        if(this.currentSprite == sprite) return;
        this.currentSprite = sprite;
        this.spriteFrame = 0;
    }

    // TODO: Test!!!
    checkCollision(gameObject) {
        if(this.colliderBox === undefined) return false;
        if(gameObject.colliderBox === undefined) return false;

        let A = {
            x: this.posX + this.colliderBox.relX,
            y: this.posY + this.colliderBox.relY,
            w: this.colliderBox.width,
            h: this.colliderBox.height
        };

        let B = {
            x: gameObject.posX + gameObject.colliderBox.relX,
            y: gameObject.posY + gameObject.colliderBox.relY,
            w: gameObject.colliderBox.width,
            h: gameObject.colliderBox.height
        };

        return !(A.x > B.x + B.w || 
                 A.x + A.w < B.x ||
                 A.y > B.y + B.h || 
                 A.y + A.h < B.y);
    }

    compareDepth(gameObject) {
        return  (this.posY + this.height) - (gameObject.posY + gameObject.height);
    }
}
