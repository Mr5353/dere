
// game.js - Uzay Savaşçısı Oyunu

let canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");
let score = 0;
let lives = 3;
let highScore = localStorage.getItem("highScore") || 0;
let gameActive = false;
let gameOver = false;

// Oyuncu gemisi özellikleri
let player = {
  x: canvas.width / 2 - 25,
  y: canvas.height - 100,
  width: 50,
  height: 50,
  speed: 7,
  color: "#4CAF50",
  isShooting: false,
  shootCooldown: 0
};

// Kontroller
let controls = {
  up: false,
  down: false,
  left: false,
  right: false,
  fire: false
};

// Mermi dizisi
let bullets = [];

// Düşman dizisi
let enemies = [];

// Meteor dizisi
let meteors = [];

// Patlama efektleri
let explosions = [];

// Yıldızlar (arka plan efekti)
let stars = [];

// Oyun ayarları
const ENEMY_SPAWN_RATE = 60; // Her 60 karede bir düşman
const METEOR_SPAWN_RATE = 120; // Her 120 karede bir meteor
const BULLET_SPEED = 10;
const ENEMY_SPEED = 3;
const METEOR_SPEED = 4;

document.getElementById("highScore").textContent = highScore;

let startScreen = document.getElementById("startScreen");
let startButton = document.getElementById("startButton");
let bgm = document.getElementById("bgm");

// Oyunu başlatma butonu
startButton.addEventListener("click", function() {
  startScreen.style.display = "none";
  startGame();
  // Müziği başlat
  bgm.play().catch(error => {
    console.log("Müzik otomatik başlatılamadı:", error);
  });
});

// Oyun başladığında müziği başlatmak için kullanıcı etkileşimi gerekiyor
document.addEventListener("click", function() {
  if (bgm.paused) {
    bgm.play().catch(error => {
      console.log("Müzik otomatik başlatılamadı:", error);
    });
  }
}, { once: true });

// Yıldızları oluştur
function createStars() {
  for (let i = 0; i < 100; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3,
      speed: 0.5 + Math.random() * 1.5
    });
  }
}

function startGame() {
  // Oyunu başlat
  gameActive = true;
  gameOver = false;
  score = 0;
  lives = 3;
  
  // Oyuncu gemisini başlangıç pozisyonuna getir
  player.x = canvas.width / 2 - player.width / 2;
  player.y = canvas.height - 100;
  
  // Dizileri temizle
  bullets = [];
  enemies = [];
  meteors = [];
  explosions = [];
  
  // Yıldızları oluştur
  createStars();
  
  // Oyun döngüsünü başlat
  requestAnimationFrame(gameLoop);
}

// Klavye kontrolleri için event listener'lar
document.addEventListener("keydown", function(event) {
  switch(event.key) {
    case "ArrowUp": controls.up = true; break;
    case "ArrowDown": controls.down = true; break;
    case "ArrowLeft": controls.left = true; break;
    case "ArrowRight": controls.right = true; break;
    case " ": controls.fire = true; break; // Space tuşu ateş etmek için
  }
});

document.addEventListener("keyup", function(event) {
  switch(event.key) {
    case "ArrowUp": controls.up = false; break;
    case "ArrowDown": controls.down = false; break;
    case "ArrowLeft": controls.left = false; break;
    case "ArrowRight": controls.right = false; break;
    case " ": controls.fire = false; break;
  }
});

// Mobil kontroller için event listener'lar
document.getElementById("upBtn").addEventListener("touchstart", function(e) {
  e.preventDefault();
  controls.up = true;
});
document.getElementById("upBtn").addEventListener("touchend", function(e) {
  e.preventDefault();
  controls.up = false;
});

document.getElementById("downBtn").addEventListener("touchstart", function(e) {
  e.preventDefault();
  controls.down = true;
});
document.getElementById("downBtn").addEventListener("touchend", function(e) {
  e.preventDefault();
  controls.down = false;
});

document.getElementById("leftBtn").addEventListener("touchstart", function(e) {
  e.preventDefault();
  controls.left = true;
});
document.getElementById("leftBtn").addEventListener("touchend", function(e) {
  e.preventDefault();
  controls.left = false;
});

document.getElementById("rightBtn").addEventListener("touchstart", function(e) {
  e.preventDefault();
  controls.right = true;
});
document.getElementById("rightBtn").addEventListener("touchend", function(e) {
  e.preventDefault();
  controls.right = false;
});

// Ateş butonu için event listener'lar
document.getElementById("fireBtn").addEventListener("touchstart", function(e) {
  e.preventDefault();
  controls.fire = true;
});
document.getElementById("fireBtn").addEventListener("touchend", function(e) {
  e.preventDefault();
  controls.fire = false;
});

// Aynı şekilde mousedown ve mouseup için de ekleyelim
document.getElementById("upBtn").addEventListener("mousedown", function() {
  controls.up = true;
});
document.getElementById("upBtn").addEventListener("mouseup", function() {
  controls.up = false;
});

document.getElementById("downBtn").addEventListener("mousedown", function() {
  controls.down = true;
});
document.getElementById("downBtn").addEventListener("mouseup", function() {
  controls.down = false;
});

document.getElementById("leftBtn").addEventListener("mousedown", function() {
  controls.left = true;
});
document.getElementById("leftBtn").addEventListener("mouseup", function() {
  controls.left = false;
});

document.getElementById("rightBtn").addEventListener("mousedown", function() {
  controls.right = true;
});
document.getElementById("rightBtn").addEventListener("mouseup", function() {
  controls.right = false;
});

document.getElementById("fireBtn").addEventListener("mousedown", function() {
  controls.fire = true;
});
document.getElementById("fireBtn").addEventListener("mouseup", function() {
  controls.fire = false;
});

// Dokunma alanı dışına çıkıldığında kontrolleri sıfırla
document.addEventListener("touchcancel", function() {
  controls.up = false;
  controls.down = false;
  controls.left = false;
  controls.right = false;
  controls.fire = false;
});

// Mouse butonundan çıkıldığında kontrolleri sıfırla
document.addEventListener("mouseup", function() {
  controls.up = false;
  controls.down = false;
  controls.left = false;
  controls.right = false;
  controls.fire = false;
});

// Oyuncu gemisini güncelle
function updatePlayer() {
  // Oyuncu gemisini hareket ettir
  if (controls.up) player.y -= player.speed;
  if (controls.down) player.y += player.speed;
  if (controls.left) player.x -= player.speed;
  if (controls.right) player.x += player.speed;
  
  // Sınırları kontrol et
  if (player.x < 0) player.x = 0;
  if (player.y < 0) player.y = 0;
  if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
  if (player.y + player.height > canvas.height) player.y = canvas.height - player.height;
  
  // Ateş etme kontrolü
  if (controls.fire && player.shootCooldown <= 0) {
    // Yeni mermi oluştur
    bullets.push({
      x: player.x + player.width / 2 - 2,
      y: player.y,
      width: 4,
      height: 15,
      color: "#fff"
    });
    
    // Ateş sesi çal
    playSound("shoot");
    
    // Ateş etme bekleme süresini ayarla
    player.shootCooldown = 15; // 15 kare bekle
  }
  
  // Ateş etme bekleme süresini azalt
  if (player.shootCooldown > 0) {
    player.shootCooldown--;
  }
}

// Mermileri güncelle
function updateBullets() {
  for (let i = bullets.length - 1; i >= 0; i--) {
    // Mermiyi hareket ettir
    bullets[i].y -= BULLET_SPEED;
    
    // Ekran dışına çıkan mermileri sil
    if (bullets[i].y + bullets[i].height < 0) {
      bullets.splice(i, 1);
      continue;
    }
    
    // Düşmanlara çarpma kontrolü
    for (let j = enemies.length - 1; j >= 0; j--) {
      if (checkCollision(bullets[i], enemies[j])) {
        // Patlama efekti oluştur
        createExplosion(enemies[j].x + enemies[j].width / 2, enemies[j].y + enemies[j].height / 2);
        
        // Düşmanı ve mermiyi sil
        enemies.splice(j, 1);
        bullets.splice(i, 1);
        
        // Puan ekle
        score += 10;
        document.getElementById("score").textContent = score;
        
        // Patlama sesi çal
        playSound("explosion");
        
        break;
      }
    }
  }
}

// Düşmanları güncelle
function updateEnemies() {
  // Yeni düşman oluştur
  if (Math.random() < 1 / ENEMY_SPAWN_RATE) {
    enemies.push({
      x: Math.random() * (canvas.width - 40),
      y: -50,
      width: 40,
      height: 40,
      speed: ENEMY_SPEED,
      color: "#ff4444"
    });
  }
  
  // Düşmanları hareket ettir
  for (let i = enemies.length - 1; i >= 0; i--) {
    enemies[i].y += enemies[i].speed;
    
    // Ekran dışına çıkan düşmanları sil
    if (enemies[i].y > canvas.height) {
      enemies.splice(i, 1);
      continue;
    }
    
    // Oyuncuya çarpma kontrolü
    if (checkCollision(enemies[i], player)) {
      // Patlama efekti oluştur
      createExplosion(enemies[i].x + enemies[i].width / 2, enemies[i].y + enemies[i].height / 2);
      
      // Düşmanı sil
      enemies.splice(i, 1);
      
      // Can azalt
      lives--;
      document.getElementById("lives").textContent = lives;
      
      // Çarpışma sesi çal
      playSound("crash");
      
      // Oyun bitti mi kontrol et
      if (lives <= 0) {
        endGame();
      }
    }
  }
}

// Meteorları güncelle
function updateMeteors() {
  // Yeni meteor oluştur
  if (Math.random() < 1 / METEOR_SPAWN_RATE) {
    let size = 20 + Math.random() * 40; // 20-60 arası boyut
    meteors.push({
      x: Math.random() * (canvas.width - size),
      y: -size,
      width: size,
      height: size,
      speed: METEOR_SPEED * (1 + Math.random() * 0.5), // Hız varyasyonu
      rotation: 0,
      rotationSpeed: 0.02 + Math.random() * 0.04 // Dönüş hızı
    });
  }
  
  // Meteorları hareket ettir
  for (let i = meteors.length - 1; i >= 0; i--) {
    meteors[i].y += meteors[i].speed;
    meteors[i].rotation += meteors[i].rotationSpeed;
    
    // Ekran dışına çıkan meteorları sil
    if (meteors[i].y > canvas.height) {
      meteors.splice(i, 1);
      continue;
    }
    
    // Oyuncuya çarpma kontrolü
    if (checkCollision(meteors[i], player)) {
      // Patlama efekti oluştur
      createExplosion(meteors[i].x + meteors[i].width / 2, meteors[i].y + meteors[i].height / 2);
      
      // Meteoru sil
      meteors.splice(i, 1);
      
      // Can azalt
      lives--;
      document.getElementById("lives").textContent = lives;
      
      // Çarpışma sesi çal
      playSound("crash");
      
      // Oyun bitti mi kontrol et
      if (lives <= 0) {
        endGame();
      }
    }
    
    // Mermilere çarpma kontrolü
    for (let j = bullets.length - 1; j >= 0; j--) {
      if (checkCollision(bullets[j], meteors[i])) {
        // Patlama efekti oluştur
        createExplosion(meteors[i].x + meteors[i].width / 2, meteors[i].y + meteors[i].height / 2);
        
        // Mermiyi sil
        bullets.splice(j, 1);
        
        // Büyük meteorlar parçalanır, küçükler yok olur
        if (meteors[i].width > 40) {
          // Büyük meteor - ikiye böl
          let newSize = meteors[i].width / 2;
          
          // İki küçük meteor oluştur
          meteors.push({
            x: meteors[i].x - 10,
            y: meteors[i].y,
            width: newSize,
            height: newSize,
            speed: meteors[i].speed * 1.2,
            rotation: 0,
            rotationSpeed: meteors[i].rotationSpeed * 1.5
          });
          
          meteors.push({
            x: meteors[i].x + 10,
            y: meteors[i].y,
            width: newSize,
            height: newSize,
            speed: meteors[i].speed * 1.2,
            rotation: 0,
            rotationSpeed: meteors[i].rotationSpeed * 1.5
          });
          
          // Puan ekle
          score += 5;
        } else {
          // Küçük meteor - puan ekle
          score += 15;
        }
        
        document.getElementById("score").textContent = score;
        
        // Patlama sesi çal
        playSound("explosion");
        
        // Orijinal meteoru sil
        meteors.splice(i, 1);
        break;
      }
    }
  }
}

// Patlama efektlerini güncelle
function updateExplosions() {
  for (let i = explosions.length - 1; i >= 0; i--) {
    explosions[i].life--;
    if (explosions[i].life <= 0) {
      explosions.splice(i, 1);
    }
  }
}

// Yıldızları güncelle (arka plan efekti)
function updateStars() {
  for (let i = 0; i < stars.length; i++) {
    stars[i].y += stars[i].speed;
    if (stars[i].y > canvas.height) {
      stars[i].y = 0;
      stars[i].x = Math.random() * canvas.width;
    }
  }
}

// Patlama efekti oluştur
function createExplosion(x, y) {
  explosions.push({
    x: x,
    y: y,
    radius: 5,
    maxRadius: 30,
    life: 20,
    color: "#ffaa00"
  });
}

// Ses efektleri
function playSound(type) {
  let sound = new Audio();
  switch(type) {
    case "shoot":
      sound.src = "https://www.soundjay.com/buttons/sounds/button-09.mp3";
      break;
    case "explosion":
      sound.src = "https://www.soundjay.com/mechanical/sounds/explosion-01.mp3";
      break;
    case "crash":
      sound.src = "https://www.soundjay.com/mechanical/sounds/car-crash-1.mp3";
      break;
  }
  sound.volume = 0.3;
  sound.play().catch(e => console.log("Ses çalınamadı:", e));
}

// Çarpışma kontrolü
function checkCollision(obj1, obj2) {
  return obj1.x < obj2.x + obj2.width &&
         obj1.x + obj1.width > obj2.x &&
         obj1.y < obj2.y + obj2.height &&
         obj1.y + obj1.height > obj2.y;
}

// Oyun bittiğinde çağrılacak fonksiyon
function endGame() {
  gameActive = false;
  gameOver = true;
  
  // Yüksek skoru güncelle
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("highScore", highScore);
    document.getElementById("highScore").textContent = highScore;
  }
  
  // Oyun bitti ekranını göster
  let endScreen = document.createElement("div");
  endScreen.id = "endScreen";
  endScreen.innerHTML = `
    <h1>Oyun Bitti!</h1>
    <p>Skorunuz: ${score}</p>
    <button onclick="location.reload()">Tekrar Oyna</button>
  `;
  document.body.appendChild(endScreen);
}

// Oyuncu gemisini çiz
function drawPlayer() {
  ctx.fillStyle = player.color;
  
  // Gemi gövdesi (üçgen)
  ctx.beginPath();
  ctx.moveTo(player.x + player.width / 2, player.y);
  ctx.lineTo(player.x, player.y + player.height);
  ctx.lineTo(player.x + player.width, player.y + player.height);
  ctx.closePath();
  ctx.fill();
  
  // Gemi detayları
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(player.x + player.width / 2 - 5, player.y + player.height - 15, 10, 10);
  
  // Motor ateşi
  if (controls.up) {
    ctx.fillStyle = "#ffaa00";
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2 - 10, player.y + player.height);
    ctx.lineTo(player.x + player.width / 2, player.y + player.height + 15);
    ctx.lineTo(player.x + player.width / 2 + 10, player.y + player.height);
    ctx.closePath();
    ctx.fill();
  }
}

// Mermileri çiz
function drawBullets() {
  ctx.fillStyle = "#ffff00";
  for (let bullet of bullets) {
    ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
  }
}

// Düşmanları çiz
function drawEnemies() {
  for (let enemy of enemies) {
    // Düşman gövdesi
    ctx.fillStyle = enemy.color;
    ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    
    // Düşman detayları
    ctx.fillStyle = "#000000";
    ctx.fillRect(enemy.x + 5, enemy.y + 5, enemy.width - 10, enemy.height - 10);
    
    // Düşman gözleri
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(enemy.x + 10, enemy.y + 15, 5, 5);
    ctx.fillRect(enemy.x + enemy.width - 15, enemy.y + 15, 5, 5);
  }
}

// Meteorları çiz
function drawMeteors() {
  for (let meteor of meteors) {
    ctx.save();
    ctx.translate(meteor.x + meteor.width / 2, meteor.y + meteor.height / 2);
    ctx.rotate(meteor.rotation);
    
    // Meteor gövdesi
    ctx.fillStyle = "#aa6622";
    ctx.beginPath();
    ctx.arc(0, 0, meteor.width / 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Meteor detayları (kraterler)
    ctx.fillStyle = "#884400";
    let craterSize = meteor.width / 10;
    ctx.beginPath();
    ctx.arc(meteor.width / 4, -meteor.height / 4, craterSize, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(-meteor.width / 5, meteor.height / 5, craterSize * 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }
}

// Patlama efektlerini çiz
function drawExplosions() {
  for (let explosion of explosions) {
    let radius = explosion.maxRadius * (1 - explosion.life / 20);
    let alpha = explosion.life / 20;
    
    // İç patlama (parlak)
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(explosion.x, explosion.y, radius * 0.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Dış patlama (turuncu)
    ctx.fillStyle = `rgba(255, 170, 0, ${alpha * 0.8})`;
    ctx.beginPath();
    ctx.arc(explosion.x, explosion.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Yıldızları çiz (arka plan efekti)
function drawStars() {
  ctx.fillStyle = "#ffffff";
  for (let star of stars) {
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
}

function gameLoop() {
  if (!gameActive) return;
  
  // Ekranı temizle
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Arka plan yıldızlarını güncelle ve çiz
  updateStars();
  drawStars();
  
  // Oyun nesnelerini güncelle
  updatePlayer();
  updateBullets();
  updateEnemies();
  updateMeteors();
  updateExplosions();
  
  // Oyun nesnelerini çiz
  drawBullets();
  drawEnemies();
  drawMeteors();
  drawPlayer();
  drawExplosions();
  
  // HUD'u güncelle
  document.getElementById("score").textContent = score;
  document.getElementById("lives").textContent = lives;
  
  // Bir sonraki kareyi çiz
  requestAnimationFrame(gameLoop);
}
