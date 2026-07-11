//intro Canvas
/*
const canvas = document.getElementById("board");
const context = board.getContext('2d');

console.log(context);*/
/*Canvas จะต้องใช้ค่า x (width) และค่า y (height) เพื่อกำหนดตำแหน่งใน Canvas 
.moveTo กำหนดจุดเริ่มต้นของเส้น
.lineTo กำหนดจุดสิ้นสุดของเส้น
.lineWidth กำหนดความหนาของเส้น
strokeStyle กำหนดสีของเส้น
.stroke() Function กำหนดให้ทุกอย่างเปลี่ยนสี .strokeStyle
.beginPath() Function คำสั่งที่ใช้ในการขึ้น Path ใหม๋
.closePath() Function คำสั่งที่ใช้ในการปิด Path
.fillStyle กำหนดสีและแรงเงาของพื้นที่ภายใน Path
.fill() ระบายสี
.fillRect(x , y, width, height) ระบายสีหรือสร้างสามเหลี่ยม
.strokeRect(x , y, width, height) สร้างสามเหลี่ยมไม่มีสี
.fillText(message, x, y) แสดงข้อความตามตำแหน่งที่กำหนด
.strokeText(message, x, y) เริ่มต้นที่ไม่มีสีแสดงข้อความตามตำแหน่งที่กำหนด
.font = [normal] [italic] [normal] [bold] [size] [ชื่อ font] กำหนดรูปแบบตัวอักษร
.drawImage(image, x, y, width, height) วาดรูปภาพตามตำแหน่งที่กำหนด
*/

let board;
let boardWidth = 900;
let boardHeight = 400;
let context;

// รูป
let backgroundImg;
let playerImg;
let boxImg;
let boxImg2;

// พื้น
let groundHeight = 45;

// ตัวละคร
let playerWidth = 90;
let playerHeight = 90;
let playerX = 60;
let playerY = boardHeight - playerHeight - groundHeight;

let player = {
    x: playerX,
    y: playerY,
    width: playerWidth,
    height: playerHeight
};

// เกม
let gameOver = false;
let score = 0;
let time = 0;
let maxTime = 60;
let lives = 3;

// อุปสรรค
let boxesArray = [];
let boxSpeed = -6;

// ฟิสิกส์
let velocityY = 0;
let gravity = 0.45;

// เสียง
let hitSound = null;
let jumpSound = null;
let bgMusic = null;

// ==========================================
// ✨ [เพิ่มตัวแปรเอฟเฟกต์ใหม่] ✨
// ==========================================
let playerRotation = 0; // มุมหมุนของตัวละครตอนกระโดด
let particlesArray = []; // เก็บเศษฝุ่นที่วิ่งตามเท้า
let blinkCounter = 0; // ตัวนับเฟรมสำหรับเอฟเฟกต์กระพริบตอนโดนชน

// เริ่มต้น
window.onload = function() {
    board = document.getElementById("board");
    board.width = boardWidth;
    board.height = boardHeight;
    context = board.getContext("2d");

    // โหลดรูป
    backgroundImg = new Image();
    backgroundImg.src = "background.png.png";

    playerImg = new Image();
    playerImg.src = "main.jpg";

    boxImg = new Image();
    boxImg.src = "block.png";

    boxImg2 = new Image();
    boxImg2.src = "a3.jpg";

    // debug ดูว่ารูปโหลดติดไหม
    backgroundImg.onload = () => console.log("โหลด background สำเร็จ");
    playerImg.onload = () => console.log("โหลด player สำเร็จ");
    boxImg.onload = () => console.log("โหลด block.png สำเร็จ");
    boxImg2.onload = () => console.log("โหลด a3.jpg สำเร็จ");

    backgroundImg.onerror = () => console.log("background โหลดไม่ได้");
    playerImg.onerror = () => console.log("main.jpg โหลดไม่ได้");
    boxImg.onerror = () => console.log("block.png โหลดไม่ได้");
    boxImg2.onerror = () => console.log("a3.jpg โหลดไม่ได้");

    // โหลดเสียง
    hitSound = new Audio("hit.mp3.wav");
    jumpSound = new Audio("jump.mp3.mp3");
    bgMusic = new Audio("Background Music.mp3");

    hitSound.preload = "auto";
    jumpSound.preload = "auto";
    bgMusic.preload = "auto";

    hitSound.volume = 1.0;
    jumpSound.volume = 1.0;
    bgMusic.volume = 0.4;
    bgMusic.loop = true;

    // ฟังปุ่มกด (สำหรับคอมพิวเตอร์)
    document.addEventListener("keydown", movePlayer);

    // ✨ ฟังการแตะหน้าจอ (สำหรับโทรศัพท์ และ ไอแพด)
    document.addEventListener("touchstart", function(e) {
        // สร้าง Object จำลองเพื่อส่งไปทำงานในฟังก์ชัน movePlayer เดิม
        let mockEvent = {
            code: "Space",
            preventDefault: function() {}
        };
        movePlayer(mockEvent);
    });

    // เปิดเพลงเมื่อเริ่มเกม
    document.addEventListener("keydown", startMusicOnFirstKey, { once: true });
    document.addEventListener("click", startMusicOnFirstKey, { once: true });
    document.addEventListener("touchstart", startMusicOnFirstKey, { once: true });

    requestAnimationFrame(update);
    randomBox();
};

function startMusicOnFirstKey() {
    if (bgMusic) {
        bgMusic.play().catch(err => console.log("เล่นเพลงพื้นหลังไม่ได้:", err));
    }
}

// วนเกม
function update() {
    if (gameOver) {
        return;
    }

    requestAnimationFrame(update);

    // ล้างจอ
    context.clearRect(0, 0, board.width, board.height);

    // พื้นหลัง
    if (backgroundImg.complete && backgroundImg.naturalWidth !== 0) {
        context.drawImage(backgroundImg, 0, 0, boardWidth, boardHeight);
    } else {
        context.fillStyle = "#63d3ff";
        context.fillRect(0, 0, boardWidth, boardHeight);
    }

    // พื้น
    drawGround();

    // แรงโน้มถ่วง
    velocityY += gravity;
    player.y = Math.min(player.y + velocityY, playerY);

    // ✨ คำนวณฝุ่นละอองใต้เท้า (สร้างเฉพาะตอนอยู่บนพื้นดิน)
    if (player.y === playerY) {
        playerRotation = 0; // ถ้ายืนบนพื้น ให้มุมหมุนเป็นศูนย์ปกติ
        if (Math.random() < 0.15) { // สุ่มปล่อยฝุ่นเป็นระยะๆ
            particlesArray.push({
                x: player.x + 20,
                y: player.y + player.height - 10,
                size: Math.random() * 6 + 4,
                speedX: Math.random() * -2 - 1,
                speedY: Math.random() * -1,
                alpha: 1
            });
        }
    } else {
        // ✨ ถ้ากำลังลอยอยู่กลางอากาศ ให้หมุนตัวตามแรงกระโดด
        playerRotation += 0.08;
    }

    // ✨ อัปเดตและวาดระบบฝุ่น
    updateAndDrawParticles();

    // วาดตัวละคร (ปรับปรุงให้รองรับเอฟเฟกต์หมุนและกระพริบ)
    drawPlayer();

    // อุปสรรค
    for (let i = 0; i < boxesArray.length; i++) {
        let box = boxesArray[i];
        box.x += boxSpeed;

        drawSingleObstacle(box);

        if (oncollision(player, box)) {
            if (hitSound) {
                hitSound.currentTime = 0;
                hitSound.play().catch(err => {
                    console.log("เล่นเสียงชนไม่ได้:", err);
                });
            }

            lives--;
            // ✨ เปิดเอฟเฟกต์ตัวกระพริบเมื่อโดนชน
            blinkCounter = 30;

            boxesArray.splice(i, 1);
            i--;

            if (lives <= 0) {
                drawHUD();
                endGame("Game Over!");
                return;
            }
        }
    }

    // ลบอุปสรรคที่ออกนอกจอ
    boxesArray = boxesArray.filter(box => box.x + box.width > 0);

    // คะแนน/เวลา
    score++;
    time += 1 / 60;

    // ลดเฟรมกระพริบลงเรื่อยๆ ในแต่ละลูป
    if (blinkCounter > 0) blinkCounter--;

    drawHUD();

    if (time >= maxTime) {
        endGame("Time Up!");
    }
}

// วาดตัวละคร
function drawPlayer() {
    // เงาด้านล่าง
    context.fillStyle = "rgba(0,0,0,0.2)";
    context.beginPath();
    context.ellipse(
        player.x + player.width / 2,
        playerY + player.height - 5,
        28,
        10,
        0,
        0,
        Math.PI * 2
    );
    context.fill();

    // ✨ ระบบกระพริบตัวละครเมื่อโดนชน (สลับซ่อน/แสดง ทุกๆ 3 เฟรม)
    if (blinkCounter > 0 && Math.floor(blinkCounter / 3) % 2 === 0) {
        return; // ข้ามการวาดเฟรมนี้เพื่อให้ตัวละครดูหายตัวไปชั่วขณะ
    }

    // ✨ บันทึกสถานะก่อนหมุนภาพตัวละคร
    context.save();
    // ย้ายจุดศูนย์กลางการหมุนไปไว้ที่กลางตัวละคร
    context.translate(player.x + player.width / 2, player.y + player.height / 2);
    context.rotate(playerRotation);

    // วาดตัวละครที่จุดหมุนใหม่ (ลบตำแหน่งเดิมออกกึ่งหนึ่งเนื่องจากย้ายจุดแกนไปกลางภาพแล้ว)
    if (playerImg.complete && playerImg.naturalWidth !== 0) {
        context.drawImage(playerImg, -player.width / 2, -player.height / 2, player.width, player.height);
    } else {
        context.fillStyle = "orange";
        context.fillRect(-player.width / 2, -player.height / 2, player.width, player.height);
    }

    context.restore(); // คืนค่าสถานะ Canvas ปกติ
}

// ✨ ฟังก์ชันสำหรับอัปเดตและวาดฝุ่นวิ่งตามเท้า
function updateAndDrawParticles() {
    for (let i = 0; i < particlesArray.length; i++) {
        let p = particlesArray[i];
        p.x += p.speedX;
        p.y += p.speedY;
        p.alpha -= 0.02; // ค่อยๆ จางลง
        p.size *= 0.98; // ค่อยๆ เล็กลง

        if (p.alpha <= 0) {
            particlesArray.splice(i, 1);
            i--;
            continue;
        }

        context.fillStyle = `rgba(50, 50, 50, ${p.alpha})`;
        context.beginPath();
        context.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        context.fill();
    }
}

// วาดพื้น
function drawGround() {
    context.fillStyle = "#ff7b7b";
    context.fillRect(0, boardHeight - groundHeight, boardWidth, groundHeight);

    context.fillStyle = "#ffd166";
    context.fillRect(0, boardHeight - groundHeight, boardWidth, 6);

    context.fillStyle = "rgba(255,255,255,0.35)";
    for (let i = 0; i < boardWidth; i += 40) {
        context.fillRect(i, boardHeight - 20, 20, 6);
    }
}

// HUD
function drawHUD() {
    context.font = "bold 22px Arial";
    drawInfoBox(20, 15, 180, 42, "Score : " + score, "left");
    drawInfoBox(boardWidth / 2 - 90, 15, 180, 42, "Lives : " + lives, "center");
    drawInfoBox(boardWidth - 200, 15, 180, 42, "Time : " + time.toFixed(1), "right");
}

function drawInfoBox(x, y, w, h, text, alignType) {
    // ✨ เพิ่มมิติเงาหลังกล่อง HUD
    context.shadowColor = "rgba(0, 0, 0, 0.15)";
    context.shadowBlur = 6;
    context.shadowOffsetY = 3;

    context.fillStyle = "rgba(255,255,255,0.85)"; // ปรับพื้นหลังสว่างเนียนตาขึ้น
    context.strokeStyle = "#333";
    context.lineWidth = 2;
    roundRect(context, x, y, w, h, 12, true, true);

    // ล้างค่าเงาเพื่อไม่ให้มีผลกระทบกับตัวอักษร
    context.shadowBlur = 0;
    context.shadowOffsetY = 0;

    context.fillStyle = "#111";
    context.textBaseline = "middle";

    if (alignType === "left") {
        context.textAlign = "left";
        context.fillText(text, x + 15, y + h / 2);
    } else if (alignType === "right") {
        context.textAlign = "right";
        context.fillText(text, x + w - 15, y + h / 2);
    } else {
        context.textAlign = "center";
        context.fillText(text, x + w / 2, y + h / 2);
    }
}

// วาดอุปสรรคทั้งหมด
function drawObstacles() {
    for (let box of boxesArray) {
        drawSingleObstacle(box);
    }
}

function drawSingleObstacle(box) {
    // เงา
    context.fillStyle = "rgba(0,0,0,0.18)";
    context.beginPath();
    context.ellipse(
        box.x + box.width / 2,
        boardHeight - groundHeight + 8,
        box.width / 2.2,
        8,
        0,
        0,
        Math.PI * 2
    );
    context.fill();

    // รูปอุปสรรค
    if (box.Img && box.Img.complete && box.Img.naturalWidth !== 0) {
        context.drawImage(box.Img, box.x, box.y, box.width, box.height);
    } else {
        context.fillStyle = "red";
        context.fillRect(box.x, box.y, box.width, box.height);
    }
}

// กระโดด
function movePlayer(e) {
    if (gameOver) return;

    // กัน Space เลื่อนหน้าเว็บ
    if (e.code === "Space") {
        if (e.preventDefault) e.preventDefault();
    }

    if (e.code === "Space" && player.y === playerY) {
        velocityY = -11;

        // ✨ ระเบิดกลุ่มฝุ่นก้อนใหญ่ทันทีที่กดกระโดดส่งตัวขึ้นไป
        for (let i = 0; i < 8; i++) {
            particlesArray.push({
                x: player.x + player.width / 2,
                y: player.y + player.height - 5,
                size: Math.random() * 5 + 3,
                speedX: Math.random() * 4 - 2,
                speedY: Math.random() * -2 - 1,
                alpha: 1
            });
        }

        if (jumpSound) {
            jumpSound.currentTime = 0;
            jumpSound.play().catch(err => {
                console.log("เล่นเสียงกระโดดไม่ได้:", err);
            });
        }
    }
}

// สร้างอุปสรรค
function createBox() {
    if (gameOver) return;

    let randomType = Math.random();
    let box;

    // สุ่มให้มี 2 แบบจริง ๆ
    if (randomType < 0.5) {
        box = {
            Img: boxImg,
            x: boardWidth,
            y: boardHeight - 55 - groundHeight,
            width: 55,
            height: 55
        };
        console.log("สุ่มได้ block.png");
    } else {
        box = {
            Img: boxImg2,
            x: boardWidth,
            y: boardHeight - 75 - groundHeight,
            width: 60,
            height: 75
        };
        console.log("สุ่มได้ a3.jpg");
    }

    boxesArray.push(box);

    if (boxesArray.length > 8) {
        boxesArray.shift();
    }
}

// สุ่มอุปสรรค
function randomBox() {
    if (gameOver) return;

    createBox();

    // สุ่มเวลา 1 - 2.8 วินาที
    let randomTime = Math.random() * 1800 + 1000;
    setTimeout(randomBox, randomTime);
}

// ตรวจชน
function oncollision(obj1, obj2) {
    return (
        obj1.x < obj2.x + obj2.width &&
        obj1.x + obj1.width > obj2.x &&
        obj1.y < obj2.y + obj2.height &&
        obj1.y + obj1.height > obj2.y
    );
}

// จบเกม
function endGame(message) {
    gameOver = true;

    if (bgMusic) {
        bgMusic.volume = 0.1;
    }

    // พื้นหลังมืดลงไล่เฉดสีเบาๆ
    context.fillStyle = "rgba(0,0,0,0.55)";
    context.fillRect(0, 0, boardWidth, boardHeight);

    // กล่องข้อความจากขาวโล่งๆ เป็นกล่องไล่เฉดสีสุดโมเดิร์น (ส้ม-แดง-ชมพู)
    let gradient = context.createLinearGradient(boardWidth / 2 - 180, 110, boardWidth / 2 + 180, 270);
    gradient.addColorStop(0, "#ff416c");
    gradient.addColorStop(1, "#ff4b2b");

    context.fillStyle = gradient;
    context.strokeStyle = "#ffffff";
    context.lineWidth = 4;
    roundRect(context, boardWidth / 2 - 180, 110, 360, 160, 20, true, true);

    context.textAlign = "center";

    // ตัวหนังสือข้อความจบเกม
    context.fillStyle = "#ffffff";
    context.font = "bold 42px Arial";
    context.fillText(message, boardWidth / 2, 165);

    // ตัวหนังสือคะแนน
    context.fillStyle = "#ffd166";
    context.font = "bold 28px Arial";
    context.fillText("Final Score : " + score, boardWidth / 2, 215);

    // คำแนะนำปุ่ม
    context.fillStyle = "rgba(255,255,255,0.8)";
    context.font = "20px Arial";
    // ปรับข้อความให้เข้ากับทั้งสองแพลตฟอร์ม
    context.fillText("กดแตะหน้าจอหรือรีโหลดเพื่อเล่นใหม่", boardWidth / 2, 255);

    // เมื่อจบเกม ถ้าแตะหน้าจอมือถืออีกครั้งให้รีเซ็ตเกม
    document.addEventListener("touchstart", resetGame, { once: true });
}

// กล่องมุมโค้ง
function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
    if (typeof radius === "number") {
        radius = { tl: radius, tr: radius, br: radius, bl: radius };
    }

    ctx.beginPath();
    ctx.moveTo(x + radius.tl, y);
    ctx.lineTo(x + width - radius.tr, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius.tr);
    ctx.lineTo(x + width, y + height - radius.br);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius.br, y + height);
    ctx.lineTo(x + radius.bl, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius.bl);
    ctx.lineTo(x, y + radius.tl);
    ctx.quadraticCurveTo(x, y, x + radius.tl, y);
    ctx.closePath();

    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
}

// รีเซ็ต
function resetGame() {
    location.reload();
}