import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Heart, Sparkles } from "lucide-react";
import "./styles.css";

const reactions = [
  "Stay awake, sunshine ☀️",
  "You got this ❤️",
  "Peach sent extra energy 🍑",
  "Pizza power 🍕",
  "Lucky clover activated 🍀",
  "Night shift hero ⭐",
];

function Stars() {
  const stars = useMemo(
    () =>
      Array.from({ length: 58 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 88}%`,
        delay: `${Math.random() * 4}s`,
        size: `${2 + Math.random() * 3}px`,
      })),
    [],
  );

  return (
    <div className="stars" aria-hidden="true">
      {stars.map((star) => (
        <span key={star.id} style={star} />
      ))}
    </div>
  );
}

function FloatingBits() {
  const bits = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        text: i % 3 === 0 ? "♡" : i % 3 === 1 ? "✦" : "✧",
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 8}s`,
        duration: `${7 + Math.random() * 7}s`,
      })),
    [],
  );

  return (
    <div className="floating-bits" aria-hidden="true">
      {bits.map((bit) => (
        <span key={bit.id} style={bit}>
          {bit.text}
        </span>
      ))}
    </div>
  );
}

function PixelHeart() {
  return (
    <div className="corner-heart" aria-label="winking pixel heart">
      <Heart size={18} fill="currentColor" />
      <span />
    </div>
  );
}

function Envelope({ isOpen, onOpen }) {
  return (
    <button
      className={`envelope-button ${isOpen ? "is-open" : ""}`}
      onClick={onOpen}
      aria-label="Open your surprise"
      disabled={isOpen}
    >
      <div className="envelope">
        <div className="letter-peek" />
        <div className="env-back" />
        <div className="env-flap" />
        <div className="env-front-left" />
        <div className="env-front-right" />
        <div className="heart-sticker">♥</div>
      </div>
    </button>
  );
}

function Landing({ onStartGame }) {
  const [opened, setOpened] = useState(false);
  const [burst, setBurst] = useState(false);

  const openEnvelope = () => {
    setOpened(true);
    setBurst(true);
    softPop(0.08, 640);
    if (navigator.vibrate) navigator.vibrate([35, 25, 45]);
  };

  return (
    <main className="screen landing">
      <Stars />
      <FloatingBits />
      <PixelHeart />
      <section className={`surprise ${opened ? "opened" : ""}`}>
        <p className="tap-copy">Tap the envelope to open your surprise 💌</p>
        <Envelope isOpen={opened} onOpen={openEnvelope} />
        {burst && (
          <div className="burst" aria-hidden="true">
            {Array.from({ length: 26 }, (_, i) => (
              <span key={i} style={{ "--i": i }}>
                {i % 4 === 0
                  ? "♥"
                  : i % 4 === 1
                    ? "✦"
                    : i % 4 === 2
                      ? "✧"
                      : "★"}
              </span>
            ))}
          </div>
        )}
        <article className="love-letter">
          <h1>💌 Letter</h1>
          <p>Cheers to your first night shift as a Security Officer!</p>
          <p>
            I know the night is long, and staying awake isn't always easy, so I
            prepared a little surprise for you.
          </p>
          <p>Special gift from your Peach 🍑 to help you stay awake.</p>
          <p>Love you, Revaldo, my sunshine ☀️❤️</p>
          <button className="game-link" onClick={onStartGame}>
            Tap below to open your Night Shift Survival Game →
          </button>
        </article>
      </section>
    </main>
  );
}

function softPop(volume = 0.06, frequency = 520) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      frequency * 1.7,
      ctx.currentTime + 0.08,
    );
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.14);
  } catch {
    // Web Audio can be blocked before user interaction; the game stays quiet gracefully.
  }
}

function useOptionalImage(src, storageKey) {
  const [imageState, setImageState] = useState({ image: null, loaded: false });

  useEffect(() => {
    const img = new Image();
    img.onload = () => setImageState({ image: img, loaded: true });
    img.onerror = () => setImageState({ image: null, loaded: false });
    img.src = localStorage.getItem(storageKey) || src;
  }, [src, storageKey]);

  const saveFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      localStorage.setItem(storageKey, reader.result);
      const img = new Image();
      img.onload = () => setImageState({ image: img, loaded: true });
      img.onerror = () => setImageState({ image: null, loaded: false });
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  return { ...imageState, saveFile };
}

function drawImageContain(ctx, image, x, y, width, height) {
  const ratio = Math.min(
    width / image.naturalWidth,
    height / image.naturalHeight,
  );
  const drawWidth = image.naturalWidth * ratio;
  const drawHeight = image.naturalHeight * ratio;
  ctx.drawImage(
    image,
    x + (width - drawWidth) / 2,
    y + (height - drawHeight) / 2,
    drawWidth,
    drawHeight,
  );
}

function drawSleepyOverlay(ctx, x, y, width, height, sleepyStage) {
  if (sleepyStage <= 0) return;
  const eyeY = y + height * 0.39;
  const lidHeight = Math.min(13, 3 + sleepyStage * 2.4);
  ctx.save();
  ctx.fillStyle = `rgba(70, 38, 48, ${Math.min(0.75, 0.24 + sleepyStage * 0.1)})`;
  roundRect(ctx, x + width * 0.27, eyeY, width * 0.18, lidHeight, 5);
  ctx.fill();
  roundRect(ctx, x + width * 0.55, eyeY, width * 0.18, lidHeight, 5);
  ctx.fill();
  if (sleepyStage >= 3) {
    ctx.fillStyle = "rgba(93, 36, 48, 0.9)";
    ctx.beginPath();
    ctx.arc(
      x + width * 0.5,
      y + height * 0.57,
      3 + sleepyStage,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}

// function drawBoyAvatar(ctx, x, y, width, height, sleepyStage, boyImage) {
//   if (!boyImage) {
//     drawPixelAvatar(
//       ctx,
//       x + width / 2,
//       y + height * 0.43,
//       width / 78,
//       sleepyStage,
//     );
//     return;
//   }
//   ctx.save();
//   roundRect(ctx, x, y, width, height, 10);
//   ctx.clip();
//   drawImageContain(ctx, boyImage, x, y, width, height);
//   drawSleepyOverlay(ctx, x, y, width, height, sleepyStage);
//   ctx.restore();
// }

function drawPixelAvatar(ctx, x, y, scale, sleepyStage) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = false;
  const skin = "#b96b49";
  const shade = "#8e4637";
  const hair = "#17151d";
  const shirt = "#d93a42";
  const eyeOpen = Math.max(2, 7 - sleepyStage * 1.2);

  ctx.fillStyle = shirt;
  roundRect(ctx, -26, 39, 52, 33, 7);
  ctx.fill();
  ctx.fillStyle = skin;
  roundRect(ctx, -18, -20, 36, 55, 13);
  ctx.fill();
  ctx.fillStyle = shade;
  ctx.fillRect(-17, 7, 3, 12);
  ctx.fillRect(14, 7, 3, 12);
  ctx.fillStyle = hair;
  roundRect(ctx, -25, -35, 50, 25, 12);
  ctx.fill();
  ctx.fillRect(-20, -25, 42, 14);
  ctx.fillRect(-28, -20, 13, 18);
  ctx.fillRect(15, -23, 14, 19);
  ctx.fillStyle = "#2a2430";
  ctx.fillRect(-13, -30, 20, 4);
  ctx.fillRect(-4, -36, 23, 5);
  ctx.fillStyle = "#221015";
  ctx.fillRect(-15, -6, 13, 3);
  ctx.fillRect(4, -6, 13, 3);
  ctx.fillStyle = "#fff3e8";
  roundRect(ctx, -15, 1, 11, eyeOpen, 4);
  ctx.fill();
  roundRect(ctx, 5, 1, 11, eyeOpen, 4);
  ctx.fill();
  ctx.fillStyle = "#28131a";
  ctx.fillRect(-10, 2, 4, Math.max(1, eyeOpen - 1));
  ctx.fillRect(9, 2, 4, Math.max(1, eyeOpen - 1));
  ctx.fillStyle = shade;
  ctx.fillRect(-3, 9, 6, 8);
  ctx.fillStyle = "#5d2430";
  if (sleepyStage >= 3) {
    ctx.beginPath();
    ctx.arc(0, 27, 5 + sleepyStage, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(-7, 27, 14, 2);
  }
  ctx.fillStyle = "rgba(255, 182, 193, 0.65)";
  ctx.fillRect(-20, 17, 7, 4);
  ctx.fillRect(13, 17, 7, 4);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function Game({ onBack }) {
  const canvasRef = useRef(null);
  const avatarCanvasRef = useRef(null);
  const redBullAsset = useOptionalImage(
    "/redbull.png",
    "night-shift-redbull-image",
  );
  // const boyAsset = useOptionalImage("/boy.png", "night-shift-boy-image");
  const redBullImage = redBullAsset.image;
  // const boyImage = boyAsset.image;
  const [energy, setEnergy] = useState(100);
  const [score, setScore] = useState(0);
  const [sleepy, setSleepy] = useState(0);
  const [message, setMessage] = useState("Red Bull gives you wings!!");

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const state = {
      w: 0,
      h: 0,
      dpr: 1,
      playerX: 0,
      targetX: 0,
      playerY: 0,
      energy: 100,
      score: 0,
      sleepy: 0,
      misses: 0,
      items: [],
      particles: [],
      hearts: [],
      last: performance.now(),
      spawn: 0,
      difficulty: 1,
      running: true,
      assets: {
        redBull: redBullImage,
      },
    };

    const charms = [
      "🍑",
      "☀️",
      "❤️",
      "🍀",
      "📱",
      "💬",
      "🍕",
      "🤗",
      "✨",
      "avatar",
    ];

    const resize = () => {
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.w = window.innerWidth;
      state.h = window.innerHeight;
      canvas.width = Math.floor(state.w * state.dpr);
      canvas.height = Math.floor(state.h * state.dpr);
      canvas.style.width = `${state.w}px`;
      canvas.style.height = `${state.h}px`;
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      state.playerY = state.h - 118;
      state.playerX = state.playerX || state.w / 2;
      state.targetX = state.targetX || state.w / 2;
      state.hearts = Array.from({ length: 18 }, (_, i) => ({
        x: Math.random() * state.w,
        y: Math.random() * state.h,
        speed: 8 + Math.random() * 14,
        size: 8 + Math.random() * 12,
        phase: i,
      }));
    };

    const pointerMove = (event) => {
      const point = event.touches?.[0] || event;
      state.targetX = Math.max(44, Math.min(state.w - 44, point.clientX));
    };

    const spawnItem = () => {
      const kind = charms[Math.floor(Math.random() * charms.length)];
      state.items.push({
        kind,
        x: 28 + Math.random() * (state.w - 56),
        y: -36,
        speed: 82 + Math.random() * 70 + state.difficulty * 13,
        spin: Math.random() * Math.PI,
        size: kind === "avatar" ? 30 : 27 + Math.random() * 7,
      });
    };

    const sparkle = (x, y, text = "♥") => {
      for (let i = 0; i < 10; i += 1) {
        state.particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 90,
          vy: -30 - Math.random() * 70,
          life: 0.8,
          text: i % 2 ? "✦" : text,
        });
      }
    };

    const collect = (item) => {
      state.score += 10;
      state.energy = Math.min(100, state.energy + 7);
      state.misses = Math.max(0, state.misses - 2);
      state.sleepy = Math.max(0, state.sleepy - 0.7);
      sparkle(item.x, item.y, item.kind === "avatar" ? "♡" : item.kind);
      setScore(state.score);
      setEnergy(Math.round(state.energy));
      setSleepy(Math.round(state.sleepy));
      const next = reactions[Math.floor(Math.random() * reactions.length)];
      setMessage(next);
      softPop(0.05, 460 + Math.random() * 260);
      if (navigator.vibrate) navigator.vibrate(22);
    };

    const drawCan = (time) => {
      const bob = Math.sin(time / 240) * 5;
      const x = state.playerX;
      const y = state.playerY + bob;
      ctx.save();
      ctx.translate(x, y);
      if (state.assets.redBull) {
        drawImageContain(ctx, state.assets.redBull, -63, -43, 126, 86);
        ctx.restore();
        return;
      }
      const flap = Math.sin(time / 90) * 7;
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      roundRect(ctx, -46, 0 + flap * 0.1, 30, 20, 12);
      ctx.fill();
      roundRect(ctx, 16, 0 - flap * 0.1, 30, 20, 12);
      ctx.fill();
      ctx.fillStyle = "#c7f3ff";
      ctx.fillRect(-43, 4 + flap * 0.2, 25, 6);
      ctx.fillRect(18, 4 - flap * 0.2, 25, 6);
      const grad = ctx.createLinearGradient(-19, -35, 19, 35);
      grad.addColorStop(0, "#4bd1ff");
      grad.addColorStop(0.5, "#f7fbff");
      grad.addColorStop(1, "#ff647d");
      ctx.fillStyle = grad;
      roundRect(ctx, -20, -38, 40, 76, 10);
      ctx.fill();
      ctx.fillStyle = "#27346c";
      ctx.fillRect(-13, -26, 26, 9);
      ctx.fillStyle = "#fff8d8";
      ctx.fillRect(-10, -24, 20, 3);
      ctx.fillStyle = "#fff";
      roundRect(ctx, -13, -7, 10, 12, 5);
      ctx.fill();
      roundRect(ctx, 4, -7, 10, 12, 5);
      ctx.fill();
      ctx.fillStyle = "#19142b";
      ctx.fillRect(-9, -3, 4, 6);
      ctx.fillRect(8, -3, 4, 6);
      ctx.fillStyle = "#7b2739";
      ctx.fillRect(-5, 14, 10, 3);
      ctx.restore();
    };

    const drawItem = (item) => {
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.rotate(Math.sin(item.spin) * 0.16);

      ctx.font = `${item.size}px "Arial", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.kind, 0, 0);

      ctx.restore();
    };

    const drawBackground = (dt, time) => {
      const grad = ctx.createLinearGradient(0, 0, 0, state.h);
      grad.addColorStop(0, "#191743");
      grad.addColorStop(0.5, "#4e3d78");
      grad.addColorStop(1, "#ffc4d8");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, state.w, state.h);
      state.hearts.forEach((heart) => {
        heart.y -= heart.speed * dt;
        heart.x += Math.sin(time / 1000 + heart.phase) * 0.25;
        if (heart.y < -20) {
          heart.y = state.h + 20;
          heart.x = Math.random() * state.w;
        }
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = "#ffd9e7";
        ctx.font = `${heart.size}px serif`;
        ctx.fillText("♡", heart.x, heart.y);
        ctx.globalAlpha = 1;
      });
    };

    const tick = (time) => {
      if (!state.running) return;
      const dt = Math.min((time - state.last) / 1000, 0.033);
      state.last = time;
      state.difficulty += dt * 0.035;
      state.spawn -= dt;
      if (state.spawn <= 0) {
        spawnItem();
        state.spawn = Math.max(0.27, 0.86 - state.difficulty * 0.035);
      }
      state.energy = Math.max(
        0,
        state.energy - dt * (2.1 + state.sleepy * 0.35),
      );
      state.sleepy = Math.min(
        5,
        Math.max(0, (100 - state.energy) / 20 + state.misses * 0.16),
      );
      state.playerX += (state.targetX - state.playerX) * Math.min(1, dt * 9);

      drawBackground(dt, time);
      ctx.textAlign = "center";
      for (let i = state.items.length - 1; i >= 0; i -= 1) {
        const item = state.items[i];
        item.y += item.speed * dt;
        item.spin += dt * 4;
        drawItem(item);
        const dx = item.x - state.playerX;
        const dy = item.y - state.playerY;
        if (Math.hypot(dx, dy) < 46) {
          state.items.splice(i, 1);
          collect(item);
        } else if (item.y > state.h + 50) {
          state.items.splice(i, 1);
          state.misses += 1;
        }
      }

      state.particles.forEach((particle) => {
        particle.life -= dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        ctx.globalAlpha = Math.max(0, particle.life);
        ctx.font = "18px serif";
        ctx.fillText(particle.text, particle.x, particle.y);
        ctx.globalAlpha = 1;
      });
      state.particles = state.particles.filter((p) => p.life > 0);

      drawCan(time);
      setEnergy((old) => {
        const next = Math.round(state.energy);
        return old === next ? old : next;
      });
      setSleepy((old) => {
        const next = Math.round(state.sleepy);
        return old === next ? old : next;
      });
      requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("touchmove", pointerMove, { passive: true });
    window.addEventListener("mousemove", pointerMove);
    requestAnimationFrame(tick);

    return () => {
      state.running = false;
      window.removeEventListener("resize", resize);
      window.removeEventListener("touchmove", pointerMove);
      window.removeEventListener("mousemove", pointerMove);
    };
  }, [redBullImage]);

  // useEffect(() => {
  //   const node = avatarCanvasRef.current;
  //   if (!node) return;
  //   const ctx = node.getContext("2d");
  //   ctx.clearRect(0, 0, 96, 116);
  //   drawBoyAvatar(ctx, 14, 2, 68, 100, sleepy, boyImage);
  // }, [sleepy, boyImage]);

  return (
    <main className="screen game-screen">
      <canvas
        ref={canvasRef}
        className="game-canvas"
        aria-label="Red Bull Gives You Wings game"
      />
      <div className="game-hud">
        <button
          className="back-button"
          onClick={onBack}
          aria-label="Back to letter"
        >
          ‹
        </button>
        <div className="meter-wrap">
          <span>Energy Meter</span>
          <div className="meter">
            <i style={{ width: `${energy}%` }} />
          </div>
        </div>
        <div className="score">{score}</div>
      </div>
      <div className="avatar-status">
        <canvas width="96" height="116" ref={avatarCanvasRef} />
        <span>
          {sleepy < 2 ? "Fresh" : sleepy < 4 ? "Sleepy" : "Almost asleep"}
        </span>
      </div>
      <div className="caption">
        <Sparkles size={14} />
        {message}
      </div>
      <p className="rb-caption">Red Bull gives you wings!!</p>
      {!redBullAsset.loaded && (
        <div className="asset-hint">
          <span>Add exact images</span>
          {!redBullAsset.loaded && (
            <label>
              Red Bull
              <input
                type="file"
                accept="image/*"
                onChange={(event) =>
                  redBullAsset.saveFile(event.target.files?.[0])
                }
              />
            </label>
          )}
        </div>
      )}
      <PixelHeart />
    </main>
  );
}

function App() {
  const [mode, setMode] = useState("landing");
  return mode === "landing" ? (
    <Landing onStartGame={() => setMode("game")} />
  ) : (
    <Game onBack={() => setMode("landing")} />
  );
}

createRoot(document.getElementById("root")).render(<App />);
