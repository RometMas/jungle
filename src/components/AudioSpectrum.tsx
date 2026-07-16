import React, { useEffect, useRef } from 'react';
import { getGameplayAnalyser } from '../services/audioService';

interface Props {
  active: boolean;
}

type AudioBands = {
  bass: number;
  mid: number;
  treble: number;
  overall: number;
  beat: boolean;
};

type Firefly = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  twinkle: number;
};

type Ripple = {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  strength: number;
};

const CONFIG = {
  enabled: true,
  smoothing: 0.2,
  bass: {
    sensitivity: 1.06,
    portalScale: 0.12,
    glowIntensity: 0.8,
  },
  mid: {
    sensitivity: 1.0,
    decorMovement: 0.55,
  },
  treble: {
    sensitivity: 1.08,
    particleIntensity: 1.0,
  },
  beat: {
    threshold: 0.7,
    cooldownMs: 180,
  },
  portal: {
    baseRadiusRatio: 0.18,
  },
  fireflies: {
    maxCount: 34,
    baseSpawnPerSec: 6,
    lifeMsMin: 1000,
    lifeMsMax: 2200,
    baseSpeed: 16,
  },
  ripple: {
    maxCount: 8,
    durationMs: 720,
    expansionPerSec: 68,
  },
};

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function rangeAverage(data: Uint8Array, start: number, end: number): number {
  const safeStart = Math.max(0, Math.min(data.length - 1, start));
  const safeEnd = Math.max(safeStart + 1, Math.min(data.length, end));
  let sum = 0;

  for (let i = safeStart; i < safeEnd; i += 1) {
    sum += data[i] / 255;
  }

  return sum / (safeEnd - safeStart);
}

export function AudioSpectrum({ active }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const smoothedBandsRef = useRef<AudioBands>({
    bass: 0,
    mid: 0,
    treble: 0,
    overall: 0,
    beat: false,
  });
  const peakRef = useRef({ bass: 0.45, mid: 0.45, treble: 0.45 });
  const lastBeatAtRef = useRef(0);
  const firefliesRef = useRef<Firefly[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const portalPulseRef = useRef(0);

  useEffect(() => {
    if (!active || !CONFIG.enabled) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let frameId = 0;
    let idleTick = 0;
    let previousTs = performance.now();

    const resizeCanvas = () => {
      const ratio = window.devicePixelRatio || 1;
      const width = Math.max(1, Math.floor(canvas.clientWidth));
      const height = Math.max(1, Math.floor(canvas.clientHeight));
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const computeAudioBands = (nowMs: number): AudioBands => {
      const analyser = getGameplayAnalyser();
      if (!analyser) {
        return { bass: 0, mid: 0, treble: 0, overall: 0, beat: false };
      }

      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);

      const bassRaw = rangeAverage(data, 1, Math.floor(data.length * 0.12));
      const midRaw = rangeAverage(data, Math.floor(data.length * 0.12), Math.floor(data.length * 0.48));
      const trebleRaw = rangeAverage(data, Math.floor(data.length * 0.48), Math.floor(data.length * 0.9));

      peakRef.current.bass = Math.max(bassRaw, peakRef.current.bass * 0.992);
      peakRef.current.mid = Math.max(midRaw, peakRef.current.mid * 0.992);
      peakRef.current.treble = Math.max(trebleRaw, peakRef.current.treble * 0.992);

      const bassNorm = clamp01((bassRaw / (peakRef.current.bass + 0.1)) * CONFIG.bass.sensitivity);
      const midNorm = clamp01((midRaw / (peakRef.current.mid + 0.1)) * CONFIG.mid.sensitivity);
      const trebleNorm = clamp01((trebleRaw / (peakRef.current.treble + 0.1)) * CONFIG.treble.sensitivity);

      const previous = smoothedBandsRef.current;
      const smoothed: AudioBands = {
        bass: lerp(previous.bass, bassNorm, CONFIG.smoothing),
        mid: lerp(previous.mid, midNorm, CONFIG.smoothing),
        treble: lerp(previous.treble, trebleNorm, CONFIG.smoothing),
        overall: 0,
        beat: false,
      };

      smoothed.overall = clamp01((smoothed.bass * 0.44) + (smoothed.mid * 0.33) + (smoothed.treble * 0.23));

      const canBeat = nowMs - lastBeatAtRef.current > CONFIG.beat.cooldownMs;
      smoothed.beat = canBeat && smoothed.bass > CONFIG.beat.threshold;
      if (smoothed.beat) {
        lastBeatAtRef.current = nowMs;
      }

      smoothedBandsRef.current = smoothed;
      return smoothed;
    };

    const spawnFirefly = (width: number, height: number, intensity: number) => {
      const list = firefliesRef.current;
      if (list.length >= CONFIG.fireflies.maxCount) {
        return;
      }

      const speed = CONFIG.fireflies.baseSpeed * (0.5 + intensity * 1.1);
      const lifeMs = lerp(CONFIG.fireflies.lifeMsMin, CONFIG.fireflies.lifeMsMax, Math.random());
      const angle = lerp(-Math.PI * 0.95, -Math.PI * 0.05, Math.random());

      list.push({
        x: lerp(width * 0.08, width * 0.92, Math.random()),
        y: lerp(height * 0.58, height * 0.95, Math.random()),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.5,
        life: lifeMs,
        maxLife: lifeMs,
        size: lerp(1.2, 2.9, Math.random()),
        twinkle: Math.random() * Math.PI * 2,
      });
    };

    const updateVisualState = (bands: AudioBands, dtMs: number, width: number, height: number) => {
      portalPulseRef.current = lerp(portalPulseRef.current, bands.bass, 0.18);

      if (bands.beat && ripplesRef.current.length < CONFIG.ripple.maxCount) {
        ripplesRef.current.push({
          x: width * 0.5,
          y: height * 0.78,
          radius: width * 0.06,
          life: CONFIG.ripple.durationMs,
          maxLife: CONFIG.ripple.durationMs,
          strength: bands.bass,
        });
      }

      const spawnRate = (CONFIG.fireflies.baseSpawnPerSec * (0.35 + bands.treble * CONFIG.treble.particleIntensity))
        * (dtMs / 1000);
      const spawnCount = Math.floor(spawnRate + Math.random());
      for (let i = 0; i < spawnCount; i += 1) {
        spawnFirefly(width, height, bands.treble);
      }

      for (let i = firefliesRef.current.length - 1; i >= 0; i -= 1) {
        const p = firefliesRef.current[i];
        p.life -= dtMs;
        p.twinkle += dtMs * 0.008;
        p.x += p.vx * (dtMs / 1000);
        p.y += p.vy * (dtMs / 1000);
        p.y -= bands.treble * 8 * (dtMs / 1000);

        if (p.life <= 0 || p.x < -10 || p.x > width + 10 || p.y < -10 || p.y > height + 10) {
          firefliesRef.current.splice(i, 1);
        }
      }

      for (let i = ripplesRef.current.length - 1; i >= 0; i -= 1) {
        const r = ripplesRef.current[i];
        r.life -= dtMs;
        r.radius += CONFIG.ripple.expansionPerSec * (dtMs / 1000);
        if (r.life <= 0) {
          ripplesRef.current.splice(i, 1);
        }
      }
    };

    const drawScene = (bands: AudioBands, nowMs: number, width: number, height: number) => {
      const portalCenterX = width * 0.5;
      const portalCenterY = height * 0.62;
      const baseRadius = Math.max(9, height * CONFIG.portal.baseRadiusRatio);
      const portalScale = 1 + (portalPulseRef.current * CONFIG.bass.portalScale);
      const portalRadius = baseRadius * portalScale;

      const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
      bgGradient.addColorStop(0, 'rgba(15, 20, 14, 0.14)');
      bgGradient.addColorStop(1, 'rgba(17, 11, 9, 0.56)');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      const midSway = bands.mid * CONFIG.mid.decorMovement;
      for (let i = 0; i < 4; i += 1) {
        const y = height * (0.32 + i * 0.1);
        const sway = Math.sin((nowMs * 0.0011) + i * 0.85) * (4 + midSway * 10);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(width * 0.2, y + sway, width * 0.8, y - sway, width, y + sway * 0.4);
        ctx.strokeStyle = `rgba(120, 170, 120, ${(0.05 + bands.mid * 0.14).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      const haloRadius = portalRadius * (1.9 + bands.bass * 0.9);
      const halo = ctx.createRadialGradient(
        portalCenterX,
        portalCenterY,
        portalRadius * 0.2,
        portalCenterX,
        portalCenterY,
        haloRadius
      );
      const glow = clamp01(0.18 + bands.bass * CONFIG.bass.glowIntensity);
      halo.addColorStop(0, `rgba(255, 212, 128, ${(0.2 + glow * 0.45).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(255, 176, 92, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(portalCenterX, portalCenterY, haloRadius, 0, Math.PI * 2);
      ctx.fill();

      const portal = ctx.createRadialGradient(
        portalCenterX,
        portalCenterY,
        portalRadius * 0.15,
        portalCenterX,
        portalCenterY,
        portalRadius
      );
      portal.addColorStop(0, 'rgba(255, 239, 185, 0.95)');
      portal.addColorStop(0.55, `rgba(255, 190, 120, ${(0.6 + bands.bass * 0.25).toFixed(3)})`);
      portal.addColorStop(1, 'rgba(196, 108, 64, 0.3)');
      ctx.fillStyle = portal;
      ctx.beginPath();
      ctx.arc(portalCenterX, portalCenterY, portalRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(255, 227, 160, ${(0.35 + bands.bass * 0.45).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(portalCenterX, portalCenterY, portalRadius * 1.15, 0, Math.PI * 2);
      ctx.stroke();

      const waterY = height * 0.82;
      ctx.fillStyle = `rgba(76, 122, 127, ${(0.12 + bands.mid * 0.18).toFixed(3)})`;
      ctx.fillRect(0, waterY, width, height - waterY);

      for (const ripple of ripplesRef.current) {
        const lifeRatio = clamp01(ripple.life / ripple.maxLife);
        ctx.strokeStyle = `rgba(196, 228, 228, ${(lifeRatio * 0.32 * ripple.strength).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (const p of firefliesRef.current) {
        const lifeRatio = clamp01(p.life / p.maxLife);
        const twinkle = 0.65 + Math.sin(p.twinkle) * 0.35;
        const alpha = clamp01(lifeRatio * twinkle * (0.4 + bands.treble * 0.7));

        const fireflyGlow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4.2);
        fireflyGlow.addColorStop(0, `rgba(255, 232, 156, ${(alpha * 0.9).toFixed(3)})`);
        fireflyGlow.addColorStop(1, 'rgba(255, 232, 156, 0)');
        ctx.fillStyle = fireflyGlow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 246, 196, ${(alpha * 1.1).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawIdle = (nowMs: number, width: number, height: number) => {
      idleTick += 0.035;
      const pulse = 0.22 + Math.abs(Math.sin(idleTick)) * 0.18;
      const bands: AudioBands = {
        bass: pulse,
        mid: pulse * 0.72,
        treble: pulse * 0.62,
        overall: pulse,
        beat: false,
      };
      drawScene(bands, nowMs, width, height);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const render = (ts: number) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dtMs = Math.min(42, Math.max(12, ts - previousTs));
      previousTs = ts;

      ctx.clearRect(0, 0, width, height);

      const analyser = getGameplayAnalyser();
      if (!analyser) {
        drawIdle(ts, width, height);
      } else {
        const bands = computeAudioBands(ts);
        updateVisualState(bands, dtMs, width, height);
        drawScene(bands, ts, width, height);
      }

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [active]);

  if (!active) {
    return null;
  }

  return (
    <div className="audio-spectrum" aria-hidden="true">
      <canvas ref={canvasRef} className="audio-spectrum-canvas" />
    </div>
  );
}
