const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GRAVITY = 0.6;
const JUMP_POWER = -12;
const MOVE_SPEED = 5;

let keys = {};

// Définition des niveaux avec plateformes
const levels = [
    [
        { x: 0, y: 480, width: 800, height: 20 }, // sol
        { x: 150, y: 400, width: 120, height: 15 },
        { x: 350, y: 350, width: 120, height: 15 },
        { x: 600, y: 300, width: 150, height: 15 }
    ],
    [
        { x: 0, y: 480, width: 800, height: 20 }, // sol
        { x: 100, y: 430, width: 80, height: 15 },
        { x: 250, y: 370, width: 100, height: 15 },
        { x: 450, y: 320, width: 120, height: 15 },
        { x: 650, y: 270, width: 120, height: 15 }
    ]
];

let currentLevel = 0;

// Boule / joueur
const boule = {
    x: 50,
    y: 0,
    radius: 20,
    color: "red",
    dx: 0,
    dy: 0,
    grounded: false
};

// Écoute du clavier
document.addEventListener("keydown", (e) => {
    keys[e.code] = true;

    // Passage niveau manuel (toujours possible)
    if (e.code === "KeyN") {
        currentLevel++;
        if (currentLevel >= levels.length) currentLevel = 0;
        resetPlayer();
    }
});
document.addEventListener("keyup", (e) => {
    keys[e.code] = false;
});

// Remet la boule en position départ
function resetPlayer() {
    boule.x = 50;
    boule.y = 0;
    boule.dx = 0;
    boule.dy = 0;
    boule.grounded = false;
}

// Dessiner la boule
function drawBoule() {
    ctx.beginPath();
    ctx.arc(boule.x, boule.y, boule.radius, 0, Math.PI * 2);
    ctx.fillStyle = boule.color;
    ctx.fill();
    ctx.closePath();
}

// Dessiner plateformes
function drawPlatforms() {
    ctx.fillStyle = "#4444aa";
    levels[currentLevel].forEach(p => {
        ctx.fillRect(p.x, p.y, p.width, p.height);
    });
}

// Collision boule-plateforme (cercle-rectangle)
function checkCollision(boule, platform) {
    let closestX = Math.max(platform.x, Math.min(boule.x, platform.x + platform.width));
    let closestY = Math.max(platform.y, Math.min(boule.y, platform.y + platform.height));

    let distX = boule.x - closestX;
    let distY = boule.y - closestY;
    let distance = Math.sqrt(distX * distX + distY * distY);

    return distance < boule.radius;
}

// Mise à jour du jeu
function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Déplacement horizontal
    if (keys["ArrowLeft"]) {
        boule.x -= MOVE_SPEED;
        if (boule.x - boule.radius < 0) boule.x = boule.radius;
    }
    if (keys["ArrowRight"]) {
        boule.x += MOVE_SPEED;
        if (boule.x + boule.radius > canvas.width) boule.x = canvas.width - boule.radius;
    }

    // Gravité
    boule.dy += GRAVITY;
    boule.y += boule.dy;

    boule.grounded = false;

    // Collision plateformes
    for (const platform of levels[currentLevel]) {
        if (checkCollision(boule, platform)) {
            // Si la boule tombe dessus (dy > 0)
            if (boule.dy > 0 && boule.y - boule.radius < platform.y) {
                boule.y = platform.y - boule.radius;
                boule.dy = 0;
                boule.grounded = true;
            }
            // Bloquer si boule remonte sous une plateforme
            else if (boule.dy < 0 && boule.y + boule.radius > platform.y + platform.height) {
                boule.y = platform.y + platform.height + boule.radius;
                boule.dy = 0;
            }
        }
    }

    // Saut
    if (keys["Space"] && boule.grounded) {
        boule.dy = JUMP_POWER;
        boule.grounded = false;
    }

    // Passage automatique au niveau suivant quand la boule arrive près du bord droit
    if (boule.x + boule.radius >= canvas.width - 20) {
        currentLevel++;
        if (currentLevel >= levels.length) currentLevel = 0;
        resetPlayer();
    }

    drawPlatforms();
    drawBoule();

    // Affiche niveau
    ctx.fillStyle = "black";
    ctx.font = "20px Arial";
    ctx.fillText("Niveau: " + (currentLevel + 1) + " (Appuie sur 'N' pour changer)", 10, 30);

    requestAnimationFrame(update);
}

resetPlayer();
update();
