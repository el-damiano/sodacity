const CANVAS_HEIGHT = 720, CANVAS_WIDTH = 1200;
const canvas = document.getElementById("content");
const ctx = canvas.getContext("2d");

canvas.setAttribute("width", CANVAS_WIDTH);
canvas.setAttribute("height", CANVAS_HEIGHT);

let levelObjects = {
    "ground": [],
    "play": [],
    "sky": []
}

let player = new Avatar(50, 50, 256, 256, "player");

let stone = new GameObject(500, 200, 256, 256, new Map([["default", {src: "./assets/sprites-upscaled/damaged_stone.png", frames: 1, frameDuration: 1}]]));

levelObjects["play"].push(player);
levelObjects["play"].push(stone);

animate();
window.onload = websocket();

function animate() {
    window.requestAnimationFrame(animate);
    clearCanvas("gray");
    update();
    render();
}

function update() {
    player.movementX = 0;
    player.movementY = 0;
    if(keyPressed[actionMap["move_left"]]) player.movementX -= 1;
    if(keyPressed[actionMap["move_right"]]) player.movementX += 1;
    if(keyPressed[actionMap["move_up"]]) player.movementY -= 1;
    if(keyPressed[actionMap["move_down"]]) player.movementY += 1;
    player.update();


}

function render() {
    levelObjects["play"].sort((a, b) => { return a.compareDepth(b); });

    levelObjects["ground"].forEach((gObj) => {
        gObj.render();
    });
    levelObjects["play"].forEach((gObj) => {
        gObj.render();
    });
    levelObjects["sky"].forEach((gObj) => {
        gObj.render();
    });
}

function clearCanvas(color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

window.addEventListener('keydown', (event) => {
    let key = event.key.toLowerCase();
    keyPressed[key] = true;
});

window.addEventListener('keyup', (event) => {
    let key = event.key.toLowerCase();
    keyPressed[key] = false;
});

function websocket() {
    var conn;
    if (window["WebSocket"]) {
        console.log("WebSocket initiated");
        conn = new WebSocket("ws://" + document.location.host + "/ws");

        conn.onclose = function (evt) {
            console.log("Connection closed.");
        };
        conn.onmessage = function (evt) {
            var messages = evt.data.split('\n');
            console.log("Message received: " + messages);
        };
    } else {
        console.log("Your browser does not support WebSockets");
    }

    window.msg = function(message) {
        if (conn.readyState === WebSocket.OPEN) {
            conn.send(message);
            console.log("Message sent: " + message);
        } else {
            console.log("Connection is not open.");
        }
    };
}
