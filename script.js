// ============================================================
// 📝 1. TYPEWRITER (HALAMAN SPLASH SCREEN)
// ============================================================
const textToType = "WELCOME TO MY PORTOFOLIO";
const typewriterElement = document.getElementById("typewriterText");
const launchButton = document.getElementById("launchButton");
let charIndex = 0;

function typeEffect() {
    if (typewriterElement && charIndex < textToType.length) {
        typewriterElement.textContent += textToType.charAt(charIndex++);
        setTimeout(typeEffect, 90);
    } else if (launchButton) {
        launchButton.classList.add("show");
    }
}

// ============================================================
// 🌌 2. SPLASH CANVAS — BINTANG REALISTIS + SHOOTING STARS
// ============================================================
const canvas = document.getElementById("spaceCanvas");
let ctx, w, h, animationId;
let starsNear = [], starsMid = [], starsFar = [];
let shootingStars = [];
let nextShoot = 0;

let isBlackHoleSpawning = false;
let bhProgress = 0; 
let bhAngle = 0;    

if (canvas) {
    ctx = canvas.getContext("2d");
    
    function resize() { 
        w = canvas.width = window.innerWidth; 
        h = canvas.height = window.innerHeight; 
    }
    window.addEventListener("resize", resize);
    resize();

    function makeStars(arr, count, sizeMax, speedMax) {
        arr.length = 0;
        for (let i = 0; i < count; i++) {
            const r = Math.random();
            arr.push({
                x: Math.random() * w, y: Math.random() * h,
                r: Math.random() * sizeMax + 0.3,
                speed: Math.random() * speedMax + 0.05,
                twinklePhase: Math.random() * Math.PI * 2,
                twinkleSpeed: Math.random() * 0.02 + 0.005,
                hue: r < 0.5 ? 0 : r < 0.7 ? 210 : r < 0.85 ? 45 : 25,
                sat: r < 0.5 ? 0 : 60,
            });
        }
    }
    makeStars(starsFar,  200, 0.8, 0.08);
    makeStars(starsMid,  120, 1.2, 0.18);
    makeStars(starsNear,  60, 2.0, 0.32);

    function spawnShootingStar() {
        const side = Math.random();
        let x, y, angle;
        if (side < 0.5) { x = Math.random() * w; y = 0; angle = Math.PI / 4 + Math.random() * 0.5; }
        else             { x = 0; y = Math.random() * h * 0.5; angle = Math.random() * 0.4 - 0.2; }
        shootingStars.push({ x, y, angle, speed: 8 + Math.random() * 10, len: 80 + Math.random() * 120, life: 1 });
    }

    function drawStarLayer(arr, t) {
        arr.forEach(s => {
            if (!isBlackHoleSpawning) {
                s.y += s.speed;
                if (s.y > h) { s.y = 0; s.x = Math.random() * w; }
            } else {
                const bhX = w / 2, bhY = h / 2;
                const dx = bhX - s.x, dy = bhY - s.y;
                const dist = Math.sqrt(dx*dx + dy*dy) || 1;
                const pull = Math.min(400 / dist, 12) * bhProgress;
                s.x += (dx / dist) * pull;
                s.y += (dy / dist) * pull;
                if (dist < 10) { s.x = -9999; s.y = -9999; }
            }
            s.twinklePhase += s.twinkleSpeed;
            const alpha = 0.55 + 0.45 * Math.sin(s.twinklePhase);
            const color = s.sat === 0 ? `rgba(255,255,255,${alpha})` : `hsla(${s.hue},${s.sat}%,90%,${alpha})`;
            ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
            if (s.r > 1.3) {
                const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 3);
                glow.addColorStop(0, `hsla(${s.hue},${s.sat}%,90%,${alpha * 0.3})`);
                glow.addColorStop(1, 'transparent');
                ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2); ctx.fillStyle = glow; ctx.fill();
            }
        });
    }

    function drawNebulaLayer() {
        const nb = [
            { x: w*0.15, y: h*0.2,  r: w*0.22, c1: 'rgba(80,0,120,0.07)',  c2: 'transparent' },
            { x: w*0.85, y: h*0.7,  r: w*0.18, c1: 'rgba(0,60,120,0.06)',  c2: 'transparent' },
            { x: w*0.5,  y: h*0.85, r: w*0.25, c1: 'rgba(60,0,90,0.05)',   c2: 'transparent' },
        ];
        nb.forEach(n => {
            const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
            g.addColorStop(0, n.c1); g.addColorStop(1, n.c2);
            ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
        });
    }

    function drawBlackHole(bhX, bhY) {
        const t = bhProgress;
        const eventHorizon = 15 + t * 85;   
        const diskOuter    = eventHorizon * 3.5;
        const lensRing     = eventHorizon * 1.35;

        ctx.save();
        ctx.translate(bhX, bhY);
        const diskColors = [
            { r: diskOuter,        c: 'rgba(255,100,0,0.0)',   cIn: 'rgba(255,100,0,0.18)' },
            { r: diskOuter * 0.75, c: 'rgba(255,160,20,0.25)', cIn: 'rgba(255,200,60,0.45)' },
            { r: diskOuter * 0.55, c: 'rgba(255,220,80,0.5)',  cIn: 'rgba(255,255,180,0.7)' },
            { r: eventHorizon * 1.5, c: 'rgba(255,120,20,0.4)', cIn: 'rgba(255,180,40,0.0)' },
        ];
        ctx.rotate(bhAngle); ctx.scale(1, 0.32);
        diskColors.forEach(d => {
            const g = ctx.createRadialGradient(0, 0, eventHorizon * 0.9, 0, 0, d.r);
            g.addColorStop(0, d.cIn); g.addColorStop(1, d.c);
            ctx.beginPath(); ctx.arc(0, 0, d.r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
        });
        ctx.restore();

        ctx.save();
        ctx.translate(bhX, bhY);
        const lensGrad = ctx.createRadialGradient(0, 0, lensRing * 0.85, 0, 0, lensRing * 1.3);
        lensGrad.addColorStop(0,   'rgba(255,220,120,0.0)');
        lensGrad.addColorStop(0.4, 'rgba(255,200,80,0.55)');
        lensGrad.addColorStop(0.7, 'rgba(200,140,40,0.25)');
        lensGrad.addColorStop(1,   'transparent');
        ctx.beginPath(); ctx.arc(0, 0, lensRing * 1.3, 0, Math.PI * 2); ctx.fillStyle = lensGrad; ctx.fill();

        ctx.beginPath(); ctx.arc(0, 0, lensRing, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,230,120,${0.3 + t * 0.5})`; ctx.lineWidth = 1.5; ctx.stroke();

        const blackGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, eventHorizon * 1.1);
        blackGrad.addColorStop(0,   '#000000'); blackGrad.addColorStop(0.75,'#000000'); blackGrad.addColorStop(1,   'transparent');
        ctx.beginPath(); ctx.arc(0, 0, eventHorizon * 1.1, 0, Math.PI * 2); ctx.fillStyle = blackGrad; ctx.fill();

        if (t > 0.5) {
            const jetAlpha = (t - 0.5) * 2; const jetLen   = eventHorizon * 5 * jetAlpha;
            [-1, 1].forEach(dir => {
                const jg = ctx.createLinearGradient(0, 0, 0, dir * jetLen);
                jg.addColorStop(0,   `rgba(150,100,255,${0.6 * jetAlpha})`); jg.addColorStop(0.5, `rgba(100,150,255,${0.3 * jetAlpha})`); jg.addColorStop(1,   'transparent');
                ctx.beginPath(); ctx.moveTo(-eventHorizon * 0.15, 0); ctx.lineTo(0, dir * jetLen); ctx.lineTo(eventHorizon * 0.15, 0); ctx.fillStyle = jg; ctx.fill();
            });
        }

        const outerGlow = ctx.createRadialGradient(0, 0, eventHorizon, 0, 0, diskOuter * 1.5);
        outerGlow.addColorStop(0,   `rgba(255,120,20,${0.12 * t})`); outerGlow.addColorStop(0.5, `rgba(255,80,0,${0.06 * t})`); outerGlow.addColorStop(1,   'transparent');
        ctx.beginPath(); ctx.arc(0, 0, diskOuter * 1.5, 0, Math.PI * 2); ctx.fillStyle = outerGlow; ctx.fill();
        ctx.restore();
    }

    function drawSpace(t) {
        ctx.fillStyle = isBlackHoleSpawning ? `rgba(1,1,3,${0.35 + bhProgress * 0.15})` : 'rgba(1,1,3,0.28)';
        ctx.fillRect(0, 0, w, h);
        drawNebulaLayer();

        if (isBlackHoleSpawning) {
            if (bhProgress < 1) bhProgress = Math.min(1, bhProgress + 0.012);
            bhAngle += 0.018; drawBlackHole(w / 2, h / 2);
        }

        drawStarLayer(starsFar,  t); drawStarLayer(starsMid,  t); drawStarLayer(starsNear, t);

        if (!isBlackHoleSpawning) {
            if (t > nextShoot) { spawnShootingStar(); nextShoot = t + 3000 + Math.random() * 5000; }
            shootingStars = shootingStars.filter(s => s.life > 0);
            shootingStars.forEach(s => {
                s.x += Math.cos(s.angle) * s.speed; s.y += Math.sin(s.angle) * s.speed; s.life -= 0.018;
                const tail = ctx.createLinearGradient(s.x, s.y, s.x - Math.cos(s.angle) * s.len, s.y - Math.sin(s.angle) * s.len);
                tail.addColorStop(0, `rgba(255,255,240,${s.life * 0.9})`); tail.addColorStop(1, 'transparent');
                ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - Math.cos(s.angle) * s.len, s.y - Math.sin(s.angle) * s.len);
                ctx.strokeStyle = tail; ctx.lineWidth = 1.5; ctx.stroke();
                ctx.beginPath(); ctx.arc(s.x, s.y, 2, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${s.life})`; ctx.fill();
            });
        }
        animationId = requestAnimationFrame(drawSpace);
    }
}

function triggerBlackHole() {
    isBlackHoleSpawning = true;
    const splashContent = document.getElementById("splashContent");
    if (splashContent) splashContent.classList.add("sucked");
    
    setTimeout(() => {
        const splashScreen = document.getElementById("splashScreen");
        if (splashScreen) splashScreen.classList.add("fade-out");
        window.location.href = "main.html"; // Berpindah ke file dashboard utama
    }, 1600);
}

// ============================================================
// 🌌 3. BACKGROUND CANVAS PORTOFOLIO (HALAMAN MAIN/DASHBOARD)
// ============================================================
const bgCanvas = document.getElementById("bgCanvas");
let bgCtx, bgW, bgH, bgAnimId;
let bgStars = [];

if (bgCanvas) {
    bgCtx = bgCanvas.getContext("2d");
    
    function bgResize() {
        bgW = bgCanvas.width = window.innerWidth;
        bgH = bgCanvas.height = window.innerHeight;
    }
    window.addEventListener("resize", bgResize);
    bgResize();

    function makeBgStars() {
        bgStars = [];
        for (let i = 0; i < 280; i++) {
            const r2 = Math.random();
            bgStars.push({
                x: Math.random() * bgW, y: Math.random() * bgH,
                r: Math.random() * 1.5 + 0.2,
                speed: Math.random() * 0.04 + 0.01,
                twinklePhase: Math.random() * Math.PI * 2,
                twinkleSpeed: Math.random() * 0.015 + 0.003,
                hue: r2 < 0.55 ? 0 : r2 < 0.75 ? 210 : r2 < 0.88 ? 45 : 25,
                sat: r2 < 0.55 ? 0 : 55,
            });
        }
    }
    makeBgStars();

    function drawBgSpace() {
        bgCtx.clearRect(0, 0, bgW, bgH);
        const bg = bgCtx.createRadialGradient(bgW/2, bgH*0.1, 0, bgW/2, bgH*0.5, bgH*0.9);
        bg.addColorStop(0,   '#110722'); bg.addColorStop(0.5, '#06031a'); bg.addColorStop(1,   '#030308');
        bgCtx.fillStyle = bg; bgCtx.fillRect(0, 0, bgW, bgH);

        [
            { x: bgW*0.1,  y: bgH*0.15, r: bgW*0.3,  c: 'rgba(80,0,130,0.09)'  },
            { x: bgW*0.9,  y: bgH*0.6,  r: bgW*0.25, c: 'rgba(0,40,120,0.07)'  },
            { x: bgW*0.45, y: bgH*0.9,  r: bgW*0.35, c: 'rgba(50,0,100,0.06)'  },
            { x: bgW*0.6,  y: bgH*0.3,  r: bgW*0.2,  c: 'rgba(0,80,100,0.05)'  },
        ].forEach(n => {
            const g = bgCtx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
            g.addColorStop(0, n.c); g.addColorStop(1, 'transparent');
            bgCtx.beginPath(); bgCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2); bgCtx.fillStyle = g; bgCtx.fill();
        });

        bgStars.forEach(s => {
            s.y += s.speed;
            if (s.y > bgH) { s.y = 0; s.x = Math.random() * bgW; }
            s.twinklePhase += s.twinkleSpeed;
            const alpha = 0.4 + 0.6 * Math.abs(Math.sin(s.twinklePhase));
            const color = s.sat === 0 ? `rgba(255,255,255,${alpha})` : `hsla(${s.hue},${s.sat}%,92%,${alpha})`;
            bgCtx.beginPath(); bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2); bgCtx.fillStyle = color; bgCtx.fill();
            if (s.r > 1.1) {
                const glow = bgCtx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
                glow.addColorStop(0, `hsla(${s.hue},${s.sat}%,90%,${alpha * 0.25})`); glow.addColorStop(1, 'transparent');
                bgCtx.beginPath(); bgCtx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2); bgCtx.fillStyle = glow; bgCtx.fill();
            }
        });
        bgAnimId = requestAnimationFrame(drawBgSpace);
    }
}

// ============================================================
// 🖼️ 4. LOGIKA MULTI-MEDIA UNTUK POPUP GALERI MODAL
// ============================================================
const modal = document.getElementById("projectModal");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");

function openProject(title, mediaArray, descriptionText) {
    if (!modal || !modalTitle || !modalBody) return;
    
    modalTitle.textContent = "VISUAL LOG: " + title;
    let htmlContent = '<div class="media-gallery">';
    
    mediaArray.forEach(fileUrl => {
        const isVideo = fileUrl.toLowerCase().endsWith('.mp4') || fileUrl.toLowerCase().endsWith('.webm') || fileUrl.toLowerCase().endsWith('.mov');
        if (isVideo) {
            htmlContent += `<video class="modal-preview-media" controls autoplay loop muted playsinline><source src="${fileUrl}" type="video/mp4"></video>`;
        } else {
            htmlContent += `<img class="modal-preview-media" src="${fileUrl}" alt="${title}">`;
        }
    });
    
    htmlContent += `</div><div class="modal-description">${descriptionText}</div>`;
    modalBody.innerHTML = htmlContent;
    modal.classList.add("active");
}

function closeProject() {
    if (modal && modalBody) {
        modal.classList.remove("active");
        modalBody.innerHTML = "";
    }
}

// ============================================================
// 💬 5. TOOLTIP AUTOMATIC WHATSAPP
// ============================================================
function showWaTooltip() {
    const waFloat = document.getElementById("waFloat");
    if (waFloat) {
        waFloat.classList.add("show-tooltip");
        setTimeout(() => { waFloat.classList.remove("show-tooltip"); }, 3000);
    }
}

// ============================================================
// 🏁 6. INITIALIZATION TRIGGERS
// ============================================================
window.addEventListener("DOMContentLoaded", () => {
    if (typewriterElement) {
        typeEffect();
    }
    if (canvas) {
        requestAnimationFrame(drawSpace);
    }
    if (bgCanvas) {
        drawBgSpace();
        setTimeout(showWaTooltip, 1800);
    }
});
