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

const CONFIG = {
  enabled: true,
  smoothing: 0.18,
  beatThreshold: 0.72,
  beatCooldownMs: 180,
  maxWaveHeightRatio: 0.2,
  waveCount: 3,
  lineWidth: 1.6,
};

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function averageRange(data: Uint8Array, start: number, end: number): number {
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
  const waveEnergyRef = useRef(0);
  const wavePhaseRef = useRef(0);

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
    let previousTs = performance.now();

    const resizeCanvas = () => {
      const ratio = window.devicePixelRatio || 1;
      const width = Math.max(1, Math.floor(canvas.clientWidth));
      const height = Math.max(1, Math.floor(canvas.clientHeight));
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const computeBands = (nowMs: number): AudioBands => {
      const analyser = getGameplayAnalyser();
      if (!analyser) {
        return { bass: 0, mid: 0, treble: 0, overall: 0, beat: false };
      }

      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);

      const bassRaw = averageRange(data, 1, Math.floor(data.length * 0.12));
      const midRaw = averageRange(data, Math.floor(data.length * 0.12), Math.floor(data.length * 0.48));
      const trebleRaw = averageRange(data, Math.floor(data.length * 0.48), Math.floor(data.length * 0.9));

      peakRef.current.bass = Math.max(bassRaw, peakRef.current.bass * 0.994);
      peakRef.current.mid = Math.max(midRaw, peakRef.current.mid * 0.994);
      peakRef.current.treble = Math.max(trebleRaw, peakRef.current.treble * 0.994);

      const bassNorm = clamp01(bassRaw / Math.max(0.15, peakRef.current.bass + 0.08));
      const midNorm = clamp01(midRaw / Math.max(0.15, peakRef.current.mid + 0.08));
      const trebleNorm = clamp01(trebleRaw / Math.max(0.15, peakRef.current.treble + 0.08));

      const previous = smoothedBandsRef.current;
      const smoothed: AudioBands = {
        bass: lerp(previous.bass, bassNorm, CONFIG.smoothing),
        mid: lerp(previous.mid, midNorm, CONFIG.smoothing),
        treble: lerp(previous.treble, trebleNorm, CONFIG.smoothing),
        overall: 0,
        beat: false,
      };

      smoothed.overall = clamp01(smoothed.bass * 0.46 + smoothed.mid * 0.33 + smoothed.treble * 0.21);

      const canBeat = nowMs - lastBeatAtRef.current > CONFIG.beatCooldownMs;
      smoothed.beat = canBeat && smoothed.bass > CONFIG.beatThreshold;
      if (smoothed.beat) {
        lastBeatAtRef.current = nowMs;
      }

      smoothedBandsRef.current = smoothed;
      return smoothed;
    };

    const drawWaveBand = (bands: AudioBands, nowMs: number, width: number, height: number) => {
      const bandHeight = Math.max(20, height * CONFIG.maxWaveHeightRatio);
      const topY = height - bandHeight;
      const baseY = height;
      const innerHeight = bandHeight;

      const ambient = 0.08 + bands.overall * 0.18;
      const glow = 0.14 + bands.bass * 0.22;

      const mist = ctx.createLinearGradient(0, topY, 0, baseY);
      mist.addColorStop(0, `rgba(38, 22, 16, ${ambient.toFixed(3)})`);
      mist.addColorStop(0.7, `rgba(66, 42, 25, ${(ambient + 0.08).toFixed(3)})`);
      mist.addColorStop(1, `rgba(18, 12, 8, ${(ambient + 0.12).toFixed(3)})`);
      ctx.fillStyle = mist;
      ctx.fillRect(0, topY, width, bandHeight);

      const glowGradient = ctx.createLinearGradient(0, topY, 0, baseY);
      glowGradient.addColorStop(0, `rgba(255, 208, 122, ${(glow * 0.35).toFixed(3)})`);
      glowGradient.addColorStop(1, 'rgba(255, 208, 122, 0)');
      ctx.fillStyle = glowGradient;
      ctx.fillRect(0, topY, width, bandHeight);

      wavePhaseRef.current += 0.014 + bands.overall * 0.02;
      waveEnergyRef.current = lerp(waveEnergyRef.current, bands.bass * 0.8 + bands.mid * 0.18 + bands.treble * 0.08, 0.1);

      const waveCount = CONFIG.waveCount;
      const points = 72;
      const amplitude = innerHeight * (0.12 + waveEnergyRef.current * 0.52);
      const lineColors = [
        { color: 'rgba(255, 220, 150, 0.72)', opacity: 0.72 },
        { color: 'rgba(227, 168, 95, 0.5)', opacity: 0.5 },
        { color: 'rgba(136, 197, 132, 0.28)', opacity: 0.28 },
      ];

      for (let wave = 0; wave < waveCount; wave += 1) {
        const offset = wave * innerHeight * 0.18;
        const parallax = 1 - wave * 0.18;
        const amplitudeWave = amplitude * parallax;
        const baseLine = topY + bandHeight * (0.88 - wave * 0.14);
        const stroke = lineColors[wave];

        ctx.beginPath();
        for (let i = 0; i <= points; i += 1) {
          const t = i / points;
          const x = t * width;
          const lowWave = Math.sin(t * Math.PI * 2.2 + wavePhaseRef.current * (1.15 + wave * 0.1));
          const midWave = Math.sin(t * Math.PI * 5.1 - wavePhaseRef.current * (0.8 + wave * 0.05));
          const tremor = Math.sin(nowMs * 0.0012 + t * 18 + wave) * bands.treble * 4;
          const y = baseLine - (lowWave * amplitudeWave * 0.7) - (midWave * amplitudeWave * 0.22) - tremor;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = CONFIG.lineWidth + wave * 0.12;
        ctx.shadowColor = 'rgba(255, 204, 127, 0.35)';
        ctx.shadowBlur = 10 - wave * 2;
        ctx.stroke();
      }

      if (bands.beat) {
        const beatGlow = ctx.createRadialGradient(width * 0.5, baseY, 0, width * 0.5, baseY, width * 0.18);
        beatGlow.addColorStop(0, 'rgba(255, 223, 148, 0.28)');
        beatGlow.addColorStop(1, 'rgba(255, 223, 148, 0)');
        ctx.fillStyle = beatGlow;
        ctx.fillRect(0, topY, width, bandHeight);
      }
    };

    const drawIdle = (nowMs: number, width: number, height: number) => {
      const pulse = 0.24 + Math.abs(Math.sin(nowMs * 0.0013)) * 0.16;
      drawWaveBand(
        {
          bass: pulse,
          mid: pulse * 0.72,
          treble: pulse * 0.56,
          overall: pulse,
          beat: false,
        },
        nowMs,
        width,
        height
      );
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const render = (ts: number) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      previousTs = ts;

      ctx.clearRect(0, 0, width, height);

      const analyser = getGameplayAnalyser();
      if (!analyser) {
        drawIdle(ts, width, height);
      } else {
        const bands = computeBands(ts);
        drawWaveBand(bands, ts, width, height);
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
