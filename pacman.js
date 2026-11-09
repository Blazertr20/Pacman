//board
let board;
const rowCount = 21;
const columnCount =19;
const tileSize = 32;
const boardWidth = columnCount * tileSize;
const boardHeight = rowCount*tileSize;

let context;

//images
let blueGhostImage;
let orangeGhostImage;
let pinkGhostImage;
let redGhostImage;
let pacmanUpImage;
let pacmanDownImage;
let pacmanLeftImage;
let pacmanRightImage;
let wallImage;



//X = wall, O = skip, P = pac man, ' ' = food
//Ghosts: b = blue, o = orange, p = pink, r = red
const tileMap = [
    "XXXXXXXXXXXXXXXXXXX",
    "X        X        X",
    "X XX XXX X XXX XX X",
    "X                 X",
    "X XX X XXXXX X XX X",
    "X    X       X    X",
    "XXXX XXXX XXXX XXXX",
    "OOOX X       X XOOO",
    "XXXX X XXrXX X XXXX",
    "O       bpo       O",
    "XXXX X XXXXX X XXXX",
    "OOOX X       X XOOO",
    "XXXX X XXXXX X XXXX",
    "X        X        X",
    "X XX XXX X XXX XX X",
    "X  X     P     X  X",
    "XX X X XXXXX X X XX",
    "X    X   X   X    X",
    "X XXXXXX X XXXXXX X",
    "X                 X",
    "XXXXXXXXXXXXXXXXXXX" 
];

const walls = new Set();
const foods = new Set();
const ghosts = new Set ();
let pacman;

const direction = ['U', 'D', 'L', 'R']; //up down left n right
let score = 0;
let lives = 3;
let gameOver = false;
let gameOvertime = 0 
let gameStarttime = 0
const Gameoverscreentime = 8000; //game over screen time



window.onload = function(){
    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d");// used to draw on board

    loadImages();
    loadMap();
    //console.log(walls.size);
   // console.log(foods.size);
   // console.log(ghosts.size); 
for (let ghost of ghosts.values()) {
    const newDirection = direction[Math.floor(Math.random()*4)];//0-3.999999
    ghost.updateDirection(newDirection);

}
 gameStarttime = Date.now();
   update();
   document.addEventListener("keyup", movePacman);


}


function loadImages(){
    wallImage = new Image();
    wallImage.src ="./wall.png";

    blueGhostImage = new Image();
    blueGhostImage.src = "./blueghost.png";
    orangeGhostImage = new Image();
    orangeGhostImage.src = "./orangeghost.png";
    pinkGhostImage = new Image ();
    pinkGhostImage.src = "./pinkghost.png";
    redGhostImage = new Image ();
    redGhostImage.src = "./redghost.png";

    pacmanUpImage = new Image();
    pacmanUpImage.src = "./pacmanup.png";
    pacmanDownImage = new Image();
    pacmanDownImage.src = "./pacmandown.png";
    pacmanLeftImage = new Image();
    pacmanLeftImage.src = "./pacmanleft.png";
    pacmanRightImage = new Image();
    pacmanRightImage.src = "./pacmanright.png";

}

function loadMap() {
    walls.clear();
    foods.clear();
    ghosts.clear(); 

   
     for (let r = 0; r < rowCount; r++) {
        for (let c = 0; c < columnCount;c++){
            const row = tileMap[r];
            const tileMapChar = row[c];

            const x = c * tileSize;
            const y = r * tileSize;

            if (tileMapChar == 'X') {// block wall
                const wall= new Block (wallImage, x, y , tileSize, tileSize);
               walls.add(wall);

            }
            else if (tileMapChar == 'o') {// orange ghost
                const ghost = new Block (orangeGhostImage, x, y, tileSize, tileSize);
                ghosts.add(ghost);
             }
            else if (tileMapChar == 'b') {// blue ghost
                const ghost = new Block (blueGhostImage, x, y, tileSize, tileSize);
                ghosts.add(ghost);
            }
            else if (tileMapChar == 'p') {//pink ghost
                const ghost = new Block (pinkGhostImage, x, y, tileSize, tileSize);
                ghosts. add(ghost);
            }
            else if (tileMapChar == 'r') {// red ghost 
                const ghost = new Block (redGhostImage, x, y, tileSize, tileSize);
                ghosts.add(ghost);

            }
            else if (tileMapChar == 'P') {//pacman
                pacman = new Block(pacmanRightImage, x, y, tileSize, tileSize);
            }
            else if (tileMapChar == ' ') {// empty spaces are food
                const food = new Block(null, x + 14, y + 14, 4 ,4 );
                foods.add(food);


            } 
    }
     }
}
function update(){
    if (gameOver){
        draw(); 
    setTimeout(update, 50);
        return;
    }
    move ();
    draw();
    setTimeout(update, 50);

}


function restartGame(){
    loadMap();
    // re-roll ghost directions WITHOUT moving them (reset() already did that)
    for (let ghost of ghosts.values()){
        const newDirection = direction[Math.floor(Math.random()*4)];
        ghost.direction = newDirection;
        ghost.updateVelocity();   // set velocity, don't move yet
    }
    pacman.velocityX = 0;
    pacman.velocityY = 0;
    pacman.direction = 'R';
    pacman.image = pacmanRightImage;
    lives = 3;
    score = 0;
    gameOver = false;
    gameStarttime = Date.now();
}


function draw(){

    context.clearRect(0, 0, board.width, board.height); 
    context.drawImage(pacman.image, pacman.x, pacman.y, pacman.width, pacman.height);
    for (let ghost of ghosts.values()){
        context.drawImage(ghost.image, ghost.x, ghost.y, ghost.width, ghost.height);
    }
    for (let wall of walls.values()) {
        context.fillStyle = "blue";
        context.fillRect(wall.x, wall.y, wall.width, wall.height);
        
    }
    context.fillStyle = "white";
    for(let food of foods.values()) {
        context.fillRect(food.x, food.y, food.width, food.height);

    }

    //score
    context.fillStyle = "white"
    context.font= "14px sans-serif";
    if(gameOver){
        context.fillText("Game Over: " + String(score), tileSize/2, tileSize/2);
    }
    else{
        context.fillText("x" + String(lives) + " " + String(score), tileSize/2, tileSize/2);
    }

    // game over screen
    if (gameOver == true) drawgameOver();

}

function drawgameOver(){// dim the map
            context.fillStyle = "rgba(0, 0, 0, 0.75)";
        context.fillRect(0, 0, board.width, board.height);
        context.textAlign = "center";

        //Big game over sign
        context.fillStyle = "#ff4040";
        context.font = "bold 64px sans-serif";
        context.fillText("GAME OVER", boardWidth/2, boardHeight/2-60);

        //final score
        context.fillStyle = "white";
        context.font = "28px sans-serif";
        context.fillText("Score: " + score, boardWidth/2, boardHeight/2 - 10);

        //total playtime
        const playtimeMs = gameOvertime - gameStarttime;
        context.fillStyle = "#66ddff";
        context.font = "24px sans-serif";
        context.fillText("Playtime " + formatTime(playtimeMs), boardWidth/2, boardHeight/2 + 10);
        


        const elapsed = Date.now() - gameOvertime
        const remaining = Math.ceil((Gameoverscreentime - elapsed)/1000);

        context.fillStyle = "#ffd54a";
        context.font = "20px sans-serif";
        if (remaining > 0){
            context.fillText("Play again in " + remaining + "s" ,boardWidth/ 2, boardHeight /2 + 40);}
            context.textAlign = "left";


         // press to restart

        context.fillStyle = "#ffd54a";
        context.font = "20px sans-serif";
        context.fillText("Press any key to play again", boardWidth/2, boardHeight / 2 + 70);
        context.textAlign = "left";


}










function collision (a,b){
     return a.x< b.x + b.width &&
           a.x + a.width > b.x &&
           a.y <  b.y + b.height &&
           a.y + a.height > b.y;

}
    
function formatTime(ms){
    const totalSeconds =Math.floor(ms/ 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return minutes + "m " + String(seconds).padStart(2, "0") + "s";
}

  
function resetPositions(){
     pacman.reset();
    pacman.velocityX = 0;
    pacman.velocityY = 0;
    for(let ghost of ghosts.values()){
        ghost.reset();
        const newDirection = direction[Math.floor(Math.random()*4)];
        ghost.updateDirection(newDirection);}
}

function move (){
    pacman.x += pacman.velocityX;
    pacman.y += pacman.velocityY;

    //check for wall collision

    for (let wall of walls.values()){
        if (collision(pacman, wall)){
            pacman.x -= pacman.velocityX;
            pacman.y -= pacman.velocityY;
            break;
        }
    }

    for (let ghost of ghosts.values()){
         if (collision(ghost, pacman)){
            lives -= 1;
            if(lives == 0){
                gameOver = true;
                gameOvertime = Date.now();
                return;
            }
            resetPositions();
         }

        if (ghost.y == tileSize*9 && ghost.direction != 'U' && ghost.direction != 'D'){
            ghost.updateDirection('U');
        }



    ghost.x += ghost.velocityX;
    ghost.y += ghost.velocityY;
    for (let wall of walls.values()){
        if(collision(ghost,wall) || ghost.x <= 0 || ghost.x + ghost.width >= boardWidth) {
             ghost.x -= ghost.velocityX;
            ghost.y -= ghost.velocityY;
            const newDirection = direction[Math.floor(Math.random()*4)];
            ghost.updateDirection(newDirection);
        }
    }
}

// food tthat's been eaten
let foodEaten = null;
for (let food of foods.values()){
    if (collision(pacman, food)){
        foodEaten = food;
        score += 10;
        break;
    }
}
if (foodEaten) foods.delete(foodEaten);


// next level
if (foods.size== 0){
    loadMap();
    resetPositions();

}
}


function movePacman(e) {
    if (gameOver){
        if (Date.now() - gameOvertime < Gameoverscreentime){
              return;
        }
       restartGame();
       return;
    }
    
    if (e.code == "ArrowUp"|| e.code == "KeyW"){
        pacman.updateDirection ('U');
    }
    else if (e.code == "ArrowDown" || e.code == "KeyS"){
        pacman.updateDirection ('D');
    }
    else if (e.code == "ArrowLeft" || e.code == "KeyA"){
        pacman.updateDirection ('L');
    }
    else if (e.code == "ArrowRight" || e.code == "KeyD"){
        pacman.updateDirection ('R');
    }

    //update pacman image 

    if (pacman.direction == 'U'){
        pacman.image= pacmanUpImage;

    }else if (pacman.direction == 'D'){
        pacman.image = pacmanDownImage;
    }
    else if (pacman.direction == 'R'){
        pacman.image = pacmanRightImage;
    }
    else if (pacman.direction == 'L'){
        pacman.image = pacmanLeftImage;
    }


}


class Block{

constructor(image, x, y, width, height){
        this.image = image;
        this.x = x;
        this.width = width;
        this.y = y;
        this.height = height;

        this.startX = x;
        this.startY = y;

        this.direction = 'R';
        this.velocityX = 0;
        this.velocityY = 0;

    }
    updateDirection(direction ){
        const prevDirection = this.direction;
        this.direction = direction;
        this.updateVelocity ();
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        for (let wall of walls.values()){
            if(collision(this, wall)){
                this.x -=this.velocityX;
                this.y -=this.velocityY;
                this.direction = prevDirection;
                this.updateVelocity();
                return;
            }
        }


    }
    updateVelocity() {
        if(this.direction == 'U'){
            this.velocityX= 0;
            this.velocityY = -tileSize/4;
        }
        else if (this.direction == 'D') {
            this.velocityX = 0;
            this.velocityY = tileSize/4
        }
        else if (this.direction == 'L') {
            this.velocityX = -tileSize/4;
            this.velocityY = 0;
        }
        else if (this.direction == 'R') {
            this.velocityX = tileSize/4;
            this.velocityY = 0;
        }
    }

    reset(){
        this.x = this.startX;
        this.y = this.startY;

    }


}

