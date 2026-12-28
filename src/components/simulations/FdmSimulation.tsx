import { useEffect, useRef } from 'react';
import { CHANNELS } from '../../data/multiplexing';

interface FdmSimulationProps {
  activeChannels: Record<'A' | 'B' | 'C' | 'D', boolean>;
  guardBandMHz: number;
  timeRef: React.MutableRefObject<number>;
  isPlaying: boolean;
  tick: number;
  isDark?: boolean;
}

const CARRIER_MHZ = [100, 140, 180, 220] as const;
const WAVE_FREQS = [1.5, 2.5, 3.6, 4.9] as const;

export function FdmSimulation({
  activeChannels,
  guardBandMHz,
  timeRef,
  isPlaying,
  tick,
  isDark = false,
}: FdmSimulationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const pal = isDark
      ? {
          textPrimary: '#f1f5f9',
          textMuted: '#94a3b8',
          textSub: '#cbd5e1',
          divider: '#1e293b',
          baseline: '#334155',
          pipeBg: '#1e293b',
          pipeStroke: '#334155',
          pipeBadBg: 'rgba(225,29,72,0.16)',
          pipeBadStroke: 'rgba(244,63,94,0.5)',
          boxBg: '#e2e8f0',
          boxText: '#0f172a',
          boxSub: '#475569',
          composite: '#f8fafc',
          guardFill: 'rgba(148,163,184,0.14)',
        }
      : {
          textPrimary: '#0f172a',
          textMuted: '#64748b',
          textSub: '#475569',
          divider: '#e2e8f0',
          baseline: '#e2e8f0',
          pipeBg: '#f1f5f9',
          pipeStroke: '#cbd5e1',
          pipeBadBg: '#fff1f2',
          pipeBadStroke: '#fda4af',
          boxBg: '#0f172a',
          boxText: '#ffffff',
          boxSub: '#94a3b8',
          composite: '#0f172a',
          guardFill: 'rgba(15,23,42,0.06)',
        };

    const draw = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = container.clientWidth;
      const height = 430;
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const t = timeRef.current;
      const hasInterference = guardBandMHz < 4;
      const padX = Math.max(18, width * 0.03);
      const innerW = width - padX * 2;

      const stageTop = 18;
      const stageH = 248;
      const leftZoneX = padX;
      const leftZoneW = innerW * 0.24;
      const muxX = leftZoneX + leftZoneW + innerW * 0.03;
      const muxW = Math.max(46, innerW * 0.075);
      const pipeX = muxX + muxW;
      const pipeW = innerW * 0.31;
      const demuxX = pipeX + pipeW;
      const demuxW = muxW;
      const rightZoneX = demuxX + demuxW + innerW * 0.03;
      const rightZoneW = innerW * 0.24;

      ctx.font = '500 11px "IBM Plex Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = pal.textMuted;
      ctx.textAlign = 'left';
      ctx.fillText('输入信号（不同载波频率）', leftZoneX, stageTop);
      ctx.textAlign = 'center';
      ctx.fillText('共享信道（叠加波）', pipeX + pipeW / 2, stageTop);
      ctx.textAlign = 'right';
      ctx.fillText('带通滤波还原', rightZoneX + rightZoneW, stageTop);

      const laneTop = stageTop + 22;
      const laneH = (stageH - 28) / 4;
      const pipeCenterY = laneTop + (stageH - 28) / 2;
      const pipeHeight = 82;

      ctx.fillStyle = hasInterference ? pal.pipeBadBg : pal.pipeBg;
      ctx.strokeStyle = hasInterference ? pal.pipeBadStroke : pal.pipeStroke;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(pipeX - 2, pipeCenterY - pipeHeight / 2, pipeW + 4, pipeHeight, 10);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = hasInterference ? 'rgba(225,29,72,0.22)' : 'rgba(148,163,184,0.28)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pipeX + 8, pipeCenterY);
      ctx.lineTo(pipeX + pipeW - 8, pipeCenterY);
      ctx.stroke();
      ctx.setLineDash([]);

      const activeList = CHANNELS.filter((ch) => activeChannels[ch.id]);
      const crosstalk = hasInterference ? (4 - guardBandMHz) / 4 : 0;

      CHANNELS.forEach((ch, idx) => {
        const isActive = activeChannels[ch.id];
        const cy = laneTop + laneH * idx + laneH / 2;
        const freq = WAVE_FREQS[idx];

        ctx.strokeStyle = isActive ? `${ch.color}40` : pal.divider;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(leftZoneX + leftZoneW, cy);
        ctx.lineTo(muxX, pipeCenterY + (idx - 1.5) * 16);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(demuxX + demuxW, pipeCenterY + (idx - 1.5) * 16);
        ctx.lineTo(rightZoneX, cy);
        ctx.stroke();

        ctx.font = '600 11px "IBM Plex Mono", "Noto Sans SC", monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = isActive ? ch.color : pal.textMuted;
        ctx.fillText(`${ch.shortLabel} · ${CARRIER_MHZ[idx]}MHz`, leftZoneX, cy - 17);

        const waveStart = leftZoneX;
        const waveEnd = leftZoneX + leftZoneW - 6;
        ctx.strokeStyle = pal.baseline;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(waveStart, cy + 4);
        ctx.lineTo(waveEnd, cy + 4);
        ctx.stroke();

        if (isActive) {
          ctx.strokeStyle = ch.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          const steps = 64;
          for (let s = 0; s <= steps; s++) {
            const p = s / steps;
            const x = waveStart + p * (waveEnd - waveStart);
            const env = 0.72 + 0.28 * Math.sin((p * 2.2 - t * 0.9 + idx) * Math.PI);
            const y = cy + 4 + Math.sin((p * freq * 2.4 - t * (1.8 + idx * 0.45)) * Math.PI) * 11 * env;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        } else {
          ctx.font = '400 11px "Noto Sans SC", sans-serif';
          ctx.fillStyle = pal.textMuted;
          ctx.fillText('已关闭', waveStart + 4, cy + 8);
        }

        const rxStart = rightZoneX + 6;
        const rxEnd = rightZoneX + rightZoneW;
        ctx.strokeStyle = pal.baseline;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rxStart, cy + 4);
        ctx.lineTo(rxEnd, cy + 4);
        ctx.stroke();

        ctx.font = '500 11px "IBM Plex Mono", "Noto Sans SC", monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = isActive
          ? hasInterference && activeList.length > 1
            ? '#f43f5e'
            : ch.color
          : pal.textMuted;
        ctx.fillText(
          isActive
            ? hasInterference && activeList.length > 1
              ? `${ch.shortLabel} 含串扰`
              : `${ch.shortLabel} 清晰`
            : '静默',
          rxEnd,
          cy - 17,
        );

        if (isActive) {
          ctx.strokeStyle = ch.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          const steps = 64;
          for (let s = 0; s <= steps; s++) {
            const p = s / steps;
            const x = rxStart + p * (rxEnd - rxStart);
            const delay = 0.55;
            const env = 0.72 + 0.28 * Math.sin(((p - delay) * 2.2 - t * 0.9 + idx) * Math.PI);
            let val = Math.sin(((p - delay) * freq * 2.4 - t * (1.8 + idx * 0.45)) * Math.PI) * 11 * env;
            if (crosstalk > 0) {
              CHANNELS.forEach((other, oIdx) => {
                if (oIdx !== idx && Math.abs(oIdx - idx) === 1 && activeChannels[other.id]) {
                  val +=
                    Math.sin(((p - delay) * WAVE_FREQS[oIdx] * 2.4 - t * (1.8 + oIdx * 0.45)) * Math.PI) *
                    6 *
                    crosstalk;
                }
              });
            }
            const y = cy + 4 + val;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      });

      if (activeList.length > 0) {
        ctx.strokeStyle = hasInterference && activeList.length > 1 ? '#f43f5e' : pal.composite;
        ctx.lineWidth = 2;
        ctx.beginPath();
        const steps = 140;
        for (let s = 0; s <= steps; s++) {
          const p = s / steps;
          const x = pipeX + 10 + p * (pipeW - 20);
          let sum = 0;
          CHANNELS.forEach((ch, idx) => {
            if (!activeChannels[ch.id]) return;
            const freq = WAVE_FREQS[idx];
            const env = 0.72 + 0.28 * Math.sin(((p - 0.25) * 2.2 - t * 0.9 + idx) * Math.PI);
            sum += Math.sin(((p - 0.25) * freq * 2.8 - t * (1.8 + idx * 0.45)) * Math.PI) * env;
          });
          const scale = 28 / Math.max(1.3, Math.sqrt(activeList.length));
          const y = pipeCenterY + sum * scale;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        const pulseP = (t * 0.42) % 1;
        const pulseX = pipeX + 12 + pulseP * (pipeW - 24);
        ctx.fillStyle = hasInterference ? 'rgba(244,63,94,0.22)' : 'rgba(56,189,248,0.18)';
        ctx.beginPath();
        ctx.arc(pulseX, pipeCenterY, 10, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.font = '400 12px "Noto Sans SC", sans-serif';
        ctx.fillStyle = pal.textMuted;
        ctx.textAlign = 'center';
        ctx.fillText('请在右侧开启至少一路用户信号', pipeX + pipeW / 2, pipeCenterY + 4);
      }

      const drawBox = (x: number, title: string, sub: string) => {
        ctx.fillStyle = pal.boxBg;
        ctx.beginPath();
        ctx.roundRect(x, pipeCenterY - 56, muxW, 112, 10);
        ctx.fill();
        ctx.fillStyle = pal.boxText;
        ctx.textAlign = 'center';
        ctx.font = '600 12px "IBM Plex Mono", sans-serif';
        ctx.fillText(title, x + muxW / 2, pipeCenterY - 2);
        ctx.fillStyle = pal.boxSub;
        ctx.font = '400 10px "Noto Sans SC", sans-serif';
        ctx.fillText(sub, x + muxW / 2, pipeCenterY + 16);
      };
      drawBox(muxX, 'MUX', '合路器');
      drawBox(demuxX, 'DEMUX', '滤波器');

      const specTop = 286;
      ctx.strokeStyle = pal.divider;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, specTop - 12);
      ctx.lineTo(width - padX, specTop - 12);
      ctx.stroke();

      const specH = 114;
      const specBaseY = specTop + specH - 18;
      const minFreq = 70;
      const maxFreq = 250;
      const freqToX = (f: number) => padX + ((f - minFreq) / (maxFreq - minFreq)) * innerW;

      ctx.font = '500 11px "IBM Plex Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = pal.textSub;
      ctx.textAlign = 'left';
      ctx.fillText('实时频谱分配图（横轴：频率 MHz）', padX, specTop + 4);

      if (hasInterference && activeList.length > 1) {
        ctx.textAlign = 'right';
        ctx.fillStyle = '#f43f5e';
        ctx.fillText(`▲ 保护频带仅 ${guardBandMHz} MHz，相邻频段重叠串扰`, width - padX, specTop + 4);
      } else {
        ctx.textAlign = 'right';
        ctx.fillStyle = isDark ? '#34d399' : '#059669';
        ctx.fillText(`● 保护频带 ${guardBandMHz} MHz · 频段隔离良好`, width - padX, specTop + 4);
      }

      ctx.strokeStyle = pal.textMuted;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, specBaseY);
      ctx.lineTo(width - padX, specBaseY);
      ctx.stroke();

      const halfBW = 20 - guardBandMHz / 2;

      CHANNELS.forEach((ch, idx) => {
        const fc = CARRIER_MHZ[idx];
        const isActive = activeChannels[ch.id];
        const peakAmp = isActive
          ? 56 + Math.sin(t * (2.6 + idx * 0.7) + idx * 1.3) * 9
          : 4;

        ctx.beginPath();
        const x1 = freqToX(fc - halfBW);
        const x2 = freqToX(fc + halfBW);
        const shoulder = Math.max(8, (x2 - x1) * 0.22);

        ctx.moveTo(x1, specBaseY);
        ctx.bezierCurveTo(
          x1 + shoulder * 0.5,
          specBaseY - peakAmp * 0.9,
          x1 + shoulder,
          specBaseY - peakAmp,
          (x1 + x2) / 2,
          specBaseY - peakAmp,
        );
        ctx.bezierCurveTo(
          x2 - shoulder,
          specBaseY - peakAmp,
          x2 - shoulder * 0.5,
          specBaseY - peakAmp * 0.9,
          x2,
          specBaseY,
        );
        ctx.closePath();

        if (isActive) {
          ctx.fillStyle = `${ch.color}${isDark ? '38' : '28'}`;
          ctx.fill();
          ctx.strokeStyle = ch.color;
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          ctx.strokeStyle = pal.baseline;
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.textAlign = 'center';
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = isActive ? pal.textPrimary : pal.textMuted;
        ctx.fillText(`${fc}`, freqToX(fc), specBaseY + 14);
        if (isActive) {
          ctx.fillStyle = ch.color;
          ctx.fillText(ch.shortLabel, freqToX(fc), specBaseY - peakAmp - 6);
        }
      });

      for (let i = 0; i < 3; i++) {
        const rightEdge = CARRIER_MHZ[i] + halfBW;
        const leftEdge = CARRIER_MHZ[i + 1] - halfBW;
        const gx1 = freqToX(Math.min(rightEdge, leftEdge));
        const gx2 = freqToX(Math.max(rightEdge, leftEdge));
        if (guardBandMHz > 0) {
          ctx.fillStyle = hasInterference ? 'rgba(244,63,94,0.18)' : pal.guardFill;
          ctx.fillRect(gx1, specBaseY - 20, Math.max(2, gx2 - gx1), 20);
          ctx.fillStyle = hasInterference ? '#f43f5e' : pal.textMuted;
          ctx.font = '400 9px "Noto Sans SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('隔离', (gx1 + gx2) / 2, specBaseY - 6);
        } else {
          ctx.fillStyle = 'rgba(244,63,94,0.3)';
          ctx.fillRect(gx1 - 6, specBaseY - 40, 12, 40);
          ctx.fillStyle = '#f43f5e';
          ctx.font = '600 9px "Noto Sans SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('串扰', freqToX((CARRIER_MHZ[i] + CARRIER_MHZ[i + 1]) / 2), specBaseY + 26);
        }
      }

      ctx.restore();

      if (isPlaying) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [activeChannels, guardBandMHz, isDark, isPlaying, tick, timeRef]);

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <canvas ref={canvasRef} className="block w-full" aria-label="频分复用 FDM 实时动画演示" />
    </div>
  );
}
