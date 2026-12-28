import { useEffect, useRef } from 'react';
import { CHANNELS } from '../../data/multiplexing';

interface WdmSimulationProps {
  activeChannels: Record<'A' | 'B' | 'C' | 'D', boolean>;
  denseMode: boolean;
  timeRef: React.MutableRefObject<number>;
  isPlaying: boolean;
  tick: number;
  isDark?: boolean;
}

const WAVELENGTHS_NM = [1530, 1540, 1550, 1560] as const;

export function WdmSimulation({
  activeChannels,
  denseMode,
  timeRef,
  isPlaying,
  tick,
  isDark = false,
}: WdmSimulationProps) {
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
          claddingBg: '#1e293b',
          claddingStroke: '#475569',
          coreBg: '#020617',
          prismBg: 'rgba(51, 65, 85, 0.78)',
          prismStroke: '#94a3b8',
          prismSheen: 'rgba(255,255,255,0.28)',
          idleBg: '#1e293b',
          idleStroke: '#334155',
        }
      : {
          textPrimary: '#0f172a',
          textMuted: '#64748b',
          textSub: '#475569',
          divider: '#e2e8f0',
          claddingBg: '#e2e8f0',
          claddingStroke: '#94a3b8',
          coreBg: '#0f172a',
          prismBg: 'rgba(226, 232, 240, 0.85)',
          prismStroke: '#334155',
          prismSheen: 'rgba(255,255,255,0.65)',
          idleBg: '#f1f5f9',
          idleStroke: '#cbd5e1',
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
      const padX = Math.max(18, width * 0.03);
      const innerW = width - padX * 2;

      const stageTop = 18;
      const leftX = padX;
      const laserW = innerW * 0.16;
      const prismLeftX = leftX + laserW + innerW * 0.08;
      const prismW = Math.max(48, innerW * 0.07);
      const fiberX = prismLeftX + prismW;
      const fiberW = innerW * 0.38;
      const prismRightX = fiberX + fiberW;
      const rxX = prismRightX + prismW + innerW * 0.08;
      const rxW = laserW;

      const laneTop = stageTop + 28;
      const laneH = 54;
      const fiberY = laneTop + laneH * 2;

      ctx.font = '500 11px "IBM Plex Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = pal.textMuted;
      ctx.textAlign = 'left';
      ctx.fillText('多波长激光发射机', leftX, stageTop);
      ctx.textAlign = 'center';
      ctx.fillText(
        denseMode ? '单模光纤（DWDM 密集波分）' : '单模光纤（WDM 合波传输）',
        fiberX + fiberW / 2,
        stageTop,
      );
      ctx.textAlign = 'right';
      ctx.fillText('光电探测器接收', rxX + rxW, stageTop);

      const claddingH = 68;
      const coreH = 38;
      ctx.fillStyle = pal.claddingBg;
      ctx.strokeStyle = pal.claddingStroke;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(fiberX - 2, fiberY - claddingH / 2, fiberW + 4, claddingH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pal.coreBg;
      ctx.beginPath();
      ctx.roundRect(fiberX, fiberY - coreH / 2, fiberW, coreH, 6);
      ctx.fill();

      ctx.font = '400 10px "Noto Sans SC", sans-serif';
      ctx.fillStyle = pal.textSub;
      ctx.textAlign = 'center';
      ctx.fillText('包层 (低折射率)', fiberX + fiberW / 2, fiberY - claddingH / 2 - 7);
      ctx.fillText('纤芯 (全反射导光)', fiberX + fiberW / 2, fiberY + claddingH / 2 + 14);

      const drawPrism = (x: number, label: string, sub: string, flip: boolean) => {
        ctx.fillStyle = pal.prismBg;
        ctx.strokeStyle = pal.prismStroke;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (!flip) {
          ctx.moveTo(x, fiberY - 76);
          ctx.lineTo(x + prismW, fiberY - 24);
          ctx.lineTo(x + prismW, fiberY + 24);
          ctx.lineTo(x, fiberY + 76);
        } else {
          ctx.moveTo(x, fiberY - 24);
          ctx.lineTo(x + prismW, fiberY - 76);
          ctx.lineTo(x + prismW, fiberY + 76);
          ctx.lineTo(x, fiberY + 24);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = pal.prismSheen;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x + prismW * 0.25, fiberY - 40);
        ctx.lineTo(x + prismW * 0.72, fiberY + 18);
        ctx.stroke();

        ctx.fillStyle = pal.textPrimary;
        ctx.textAlign = 'center';
        ctx.font = '600 11px "IBM Plex Mono", sans-serif';
        ctx.fillText(label, x + prismW / 2, fiberY + 96);
        ctx.fillStyle = pal.textMuted;
        ctx.font = '400 10px "Noto Sans SC", sans-serif';
        ctx.fillText(sub, x + prismW / 2, fiberY + 111);
      };

      CHANNELS.forEach((ch, idx) => {
        const isActive = activeChannels[ch.id];
        const cy = laneTop + laneH * idx + laneH / 2;
        const wl = WAVELENGTHS_NM[idx];
        const fiberOffsetY = (idx - 1.5) * 8;

        ctx.fillStyle = isActive ? (isDark ? `${ch.color}25` : ch.softBg) : pal.idleBg;
        ctx.strokeStyle = isActive ? ch.color : pal.idleStroke;
        ctx.lineWidth = isActive ? 1.6 : 1;
        ctx.beginPath();
        ctx.roundRect(leftX, cy - 17, laserW, 34, 6);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.fillStyle = isActive ? ch.color : pal.textMuted;
        ctx.fillText(`${ch.shortLabel} · λ${idx + 1}`, leftX + 8, cy - 1);
        ctx.font = '400 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = isActive ? pal.textSub : pal.textMuted;
        ctx.fillText(`${wl} nm`, leftX + 8, cy + 12);

        ctx.fillStyle = isActive ? (isDark ? `${ch.color}25` : ch.softBg) : pal.idleBg;
        ctx.strokeStyle = isActive ? ch.color : pal.idleStroke;
        ctx.lineWidth = isActive ? 1.6 : 1;
        ctx.beginPath();
        ctx.roundRect(rxX, cy - 17, rxW, 34, 6);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'right';
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.fillStyle = isActive ? ch.color : pal.textMuted;
        ctx.fillText(isActive ? `收到 λ${idx + 1}` : '静默', rxX + rxW - 8, cy - 1);
        ctx.font = '400 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = isActive ? pal.textSub : pal.textMuted;
        ctx.fillText(`${wl} nm`, rxX + rxW - 8, cy + 12);

        if (isActive) {
          ctx.strokeStyle = ch.color;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(leftX + laserW, cy);
          ctx.lineTo(prismLeftX + 4, fiberY + (idx - 1.5) * 26);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(prismRightX + prismW - 4, fiberY + (idx - 1.5) * 26);
          ctx.lineTo(rxX, cy);
          ctx.stroke();

          ctx.globalAlpha = 0.72;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(prismLeftX + 4, fiberY + (idx - 1.5) * 26);
          ctx.lineTo(fiberX, fiberY + fiberOffsetY);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(fiberX + fiberW, fiberY + fiberOffsetY);
          ctx.lineTo(prismRightX + prismW - 4, fiberY + (idx - 1.5) * 26);
          ctx.stroke();
          ctx.globalAlpha = 1;

          ctx.strokeStyle = ch.color;
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          const steps = 64;
          const spatialFreq = 5.5 + idx * 1.3;
          for (let s = 0; s <= steps; s++) {
            const p = s / steps;
            const x = fiberX + p * fiberW;
            const y =
              fiberY +
              fiberOffsetY +
              Math.sin((p * spatialFreq - t * (1.8 + idx * 0.25)) * Math.PI) * 3.4;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          for (let pIdx = 0; pIdx < 2; pIdx++) {
            const prog = (t * 0.5 + idx * 0.21 + pIdx * 0.5) % 1;
            const px = fiberX + prog * fiberW;
            const py = fiberY + fiberOffsetY;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(px, py, 2.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = ch.color;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }

          const preP = (t * 0.8 + idx * 0.17) % 1;
          const lx1 = leftX + laserW;
          const ly1 = cy;
          const lx2 = prismLeftX + 4;
          const ly2 = fiberY + (idx - 1.5) * 26;
          ctx.fillStyle = ch.color;
          ctx.beginPath();
          ctx.arc(lx1 + (lx2 - lx1) * preP, ly1 + (ly2 - ly1) * preP, 3.2, 0, Math.PI * 2);
          ctx.fill();

          const rx1 = prismRightX + prismW - 4;
          const ry1 = fiberY + (idx - 1.5) * 26;
          const rx2 = rxX;
          const ry2 = cy;
          ctx.beginPath();
          ctx.arc(rx1 + (rx2 - rx1) * preP, ry1 + (ry2 - ry1) * preP, 3.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = pal.divider;
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(leftX + laserW, cy);
          ctx.lineTo(prismLeftX + 4, fiberY + (idx - 1.5) * 26);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(prismRightX + prismW - 4, fiberY + (idx - 1.5) * 26);
          ctx.lineTo(rxX, cy);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      drawPrism(prismLeftX, '合波器', 'Optical MUX', false);
      drawPrism(prismRightX, '分波器', 'Optical DEMUX', true);

      const specTop = 294;
      ctx.strokeStyle = pal.divider;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, specTop - 12);
      ctx.lineTo(width - padX, specTop - 12);
      ctx.stroke();

      const activeCount = CHANNELS.filter((ch) => activeChannels[ch.id]).length;
      const totalCapacity = denseMode ? activeCount * 2 : activeCount;

      ctx.font = '500 11px "IBM Plex Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = pal.textSub;
      ctx.textAlign = 'left';
      ctx.fillText('光波段波长分布（C 波段 1525–1565 nm）', padX, specTop + 4);
      ctx.textAlign = 'right';
      ctx.fillStyle = isDark ? '#38bdf8' : '#0284c7';
      ctx.fillText(
        `当前承载 ${totalCapacity} 路波长 · 等效单纤速率 ${totalCapacity * 10} Gbps`,
        width - padX,
        specTop + 4,
      );

      const barBaseY = specTop + 88;
      ctx.strokeStyle = pal.textMuted;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, barBaseY);
      ctx.lineTo(width - padX, barBaseY);
      ctx.stroke();

      const minWl = 1524;
      const maxWl = 1566;
      const wlToX = (wl: number) => padX + ((wl - minWl) / (maxWl - minWl)) * innerW;

      CHANNELS.forEach((ch, idx) => {
        const wl = WAVELENGTHS_NM[idx];
        const isActive = activeChannels[ch.id];
        const peakH = isActive ? 54 : 8;

        const subPeaks = denseMode ? [wl - 2.4, wl + 2.4] : [wl];
        subPeaks.forEach((pWl, sIdx) => {
          const cx = wlToX(pWl);
          const half = denseMode ? 7 : 11;
          ctx.beginPath();
          ctx.moveTo(cx - half, barBaseY);
          ctx.quadraticCurveTo(cx, barBaseY - peakH * (sIdx === 1 ? 0.92 : 1) * 1.4, cx + half, barBaseY);
          ctx.closePath();

          if (isActive) {
            ctx.fillStyle = `${ch.color}${isDark ? '38' : '30'}`;
            ctx.fill();
            ctx.strokeStyle = ch.color;
            ctx.lineWidth = 2;
            ctx.stroke();
          } else {
            ctx.strokeStyle = pal.idleStroke;
            ctx.setLineDash([2, 2]);
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.setLineDash([]);
          }
        });

        ctx.textAlign = 'center';
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = isActive ? pal.textPrimary : pal.textMuted;
        ctx.fillText(`${wl}nm`, wlToX(wl), barBaseY + 14);
        if (isActive) {
          ctx.fillStyle = ch.color;
          ctx.fillText(denseMode ? `${ch.shortLabel}×2` : `λ${idx + 1}`, wlToX(wl), barBaseY - peakH * 0.78 - 10);
        }
      });

      ctx.font = '400 11px "Noto Sans SC", sans-serif';
      ctx.fillStyle = pal.textMuted;
      ctx.textAlign = 'left';
      ctx.fillText(
        denseMode
          ? 'DWDM 将波长间隔进一步压缩至 0.8 nm 级别，同一根光纤内可并行传输数十至上百路光信号。'
          : '提示：切换右侧“DWDM 密集波分”开关，直观感受更窄波长间隔带来的倍增容量。',
        padX,
        barBaseY + 32,
      );

      ctx.restore();

      if (isPlaying) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [activeChannels, denseMode, isDark, isPlaying, tick, timeRef]);

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <canvas ref={canvasRef} className="block w-full" aria-label="波分复用 WDM 实时动画演示" />
    </div>
  );
}
