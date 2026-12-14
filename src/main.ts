import './style.css';

const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

// set canvas dimensions
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Car Properties
const car = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    angle: 0,
    velocityX: 0,
    velocityY: 0,
};

const mouse = {
    x: canvas.width / 2,
    y: canvas.height / 2,
};

const previousMouse = {
    x: mouse.x,
    y: mouse.y
};

let dragVelocityX = 0;
let dragVelocityY = 0;

let isDragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

canvas.addEventListener('pointerdown', (event) => {
    const dx = event.clientX - car.x;
    const dy = event.clientY - car.y;
    const distance = Math.sqrt(dx ** 2 + dy ** 2);
    
    if (distance < 40) {
        isDragging = true;
        previousMouse.x = car.x;
        previousMouse.y = car.y;
        dragVelocityX = 0;
        dragVelocityY = 0;
        dragOffsetX = car.x - event.clientX;
        dragOffsetY = car.y - event.clientY;
    }
});

canvas.addEventListener('pointerup', () => {
    // car.velocityX = dragVelocityX;
    // car.velocityY = dragVelocityY;
    isDragging = false;
});

canvas.addEventListener('pointermove', (event) => {
    if (isDragging) {
        mouse.x = event.clientX + dragOffsetX;
        mouse.y = event.clientY + dragOffsetY;
        dragVelocityX = mouse.x - previousMouse.x;
        dragVelocityY = mouse.y - previousMouse.y;
        previousMouse.x = mouse.x;
        previousMouse.y = mouse.y;
    }
});

// Draw the car
function drawCar() {
    ctx.save();

    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);

    // Car body
    ctx.fillStyle = 'red';
    ctx.fillRect(-20, -35, 40, 70);

    // Windshield
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(-15, -20, 30, 18);

    // Wheels
    ctx.fillStyle = '#808080';
    ctx.fillRect(-22, 20, 5, 12);
    ctx.fillRect(17, 20, 5, 12);
    ctx.fillRect(-22, -30, 5, 12);
    ctx.fillRect(17, -30, 5, 12);

    ctx.restore();
}

type SkidMark = {
    x: number;
    y: number;
    size: number;
    opacity: number;
}

const skidMarks: SkidMark[] = [];

type SmokeParticle = {
    x: number, 
    y: number,
    size: number,
    opacity: number;
};

const smokeParticles: SmokeParticle[] = [];

function createSkidMark(x: number, y: number) {
    skidMarks.push({
        x: x,
        y: y,
        size: 5,
        opacity: 0.7
    });
}

function createSmoke(x: number, y: number) {
    smokeParticles.push({
        x: x,
        y: y,
        size: 4,
        opacity: 0.45
    });
}

function drawSkidMarks() {
    skidMarks.forEach((particle) => {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 0, 0, ${particle.opacity})`;
        ctx.fill();
    });
}

function drawSmoke() {
    smokeParticles.forEach((particle) => {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180, 180, 180, ${particle.opacity})`;
        ctx.fill();
    });
}

function updateSmoke() {
    smokeParticles.forEach((particle) => {
        particle.size += 0.15;
        particle.opacity -= 0.01;
    });
    for (let i = smokeParticles.length - 1; i >= 0; i--) {
        if (smokeParticles[i].opacity <= 0) {
            smokeParticles.splice(i, 1);
        }
    }
}

function getTyrePosition(offsetX: number, offsetY: number) {
    const rotatedX = offsetX * Math.cos(car.angle) - offsetY * Math.sin(car.angle);
    const rotatedY = offsetX * Math.sin(car.angle) + offsetY * Math.cos(car.angle);

    const x = car.x + rotatedX;
    const y = car.y + rotatedY;

    return {x, y};
}

function spawnSkidMarks() {
    const leftTyre = getTyrePosition(-22, 20);
    const rightTyre = getTyrePosition(17, 20);

    createSkidMark(leftTyre.x, leftTyre.y);
    createSkidMark(rightTyre.x, rightTyre.y);
}

function spawnSmoke() {
    const leftTyre = getTyrePosition(-22, 20);
    const rightTyre = getTyrePosition(17, 20);

    createSmoke(leftTyre.x, leftTyre.y);
    createSmoke(rightTyre.x, rightTyre.y);
}

function updateCar() {
    // if (isDragging) {
    //     car.x = mouse.x;
    //     car.y = mouse.y;
    //     return;
    // }
    // const currentSpeed = Math.sqrt(
    //     car.velocityX ** 2 + car.velocityY ** 2
    // );

    const dx = mouse.x - car.x;
    const dy = mouse.y - car.y;
    const distance = Math.sqrt(dx ** 2 + dy ** 2);

    if (!isDragging && distance < 150) {
        // braking will go here
        car.velocityX -= car.velocityX * 0.05;
        car.velocityY -= car.velocityY * 0.05;
    if (!isDragging && distance < 20) {
        car.velocityX -= car.velocityX * 0.5;
        car.velocityY -= car.velocityY * 0.5;
    }
    }

    const targetAngle = Math.atan2(dy, dx) + Math.PI / 2;
    const angleChange = Math.atan2(
        Math.sin(targetAngle - car.angle),
        Math.cos(targetAngle - car.angle)
    );
    const steeringSpeed = 0.05;
    car.angle += angleChange * steeringSpeed;

    // if (currentSpeed > 0.3) {
    //     const targetAngle = Math.atan2(
    //         car.velocityX,
    //         -car.velocityY
    //     );
    //     const angleChange = Math.atan2(
    //         Math.sin(targetAngle - car.angle),
    //         Math.cos(targetAngle - car.angle)
    //     );
    //     const steeringSpeed = 0.05;
    //     car.angle += angleChange * steeringSpeed;
    // }
    const forwardX = Math.sin(car.angle);
    const forwardY = -Math.cos(car.angle);
    const forwardVelocity = 
        car.velocityX * forwardX + 
        car.velocityY * forwardY;
    const lateralVelocity = 
        car.velocityX * forwardY - 
        car.velocityY * forwardX;
    const grip = 1.01;
    const adjustedLateralVelocity = lateralVelocity * grip;
    const lateralX = forwardY;
    const lateralY = -forwardX;
    const lateralChange = adjustedLateralVelocity - lateralVelocity;
    car.velocityX += lateralChange * lateralX;
    car.velocityY += lateralChange * lateralY;

    if (distance > 1) {
        const directionX = dx/distance;
        const directionY = dy/distance;

        //Accelerate towards mouse
        car.velocityX += directionX * 0.1;
        car.velocityY += directionY * 0.1;
    }

    car.velocityX *= 0.99;
    car.velocityY *= 0.99;

    const speed = Math.sqrt(
        car.velocityX ** 2 + car.velocityY ** 2
    );

    // Speed limiter
    const maxSpeed = 5;

    if (speed > maxSpeed) {
        const scale = maxSpeed / speed;

        car.velocityX = car.velocityX * scale;
        car.velocityY = car.velocityY * scale;
    }
    
    if (Math.abs(car.velocityX) < 0.05) {
        car.velocityX = 0;
    }

    if (Math.abs(car.velocityY) < 0.05) {
        car.velocityY = 0;
    }

    //Update car position
    car.x += car.velocityX;
    car.y += car.velocityY;

    const margin = 40;

    if (car.x < margin) {
        car.x = margin;
        car.velocityX = 0;
    }

    if (car.x > canvas.width - margin) {
        car.x = canvas.width - margin;
        car.velocityX = 0;
    }

    if (car.y < margin) {
        car.y = margin;
        car.velocityY = 0;
    }

    if (car.y > canvas.height - margin) {
        car.y = canvas.height - margin;
        car.velocityY = 0;
    }
}

// Game loop
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    updateCar();
    spawnSmoke();
    updateSmoke();
    spawnSkidMarks();
    drawSkidMarks();
    drawSmoke();
    drawCar();

    requestAnimationFrame(gameLoop);
}

gameLoop();