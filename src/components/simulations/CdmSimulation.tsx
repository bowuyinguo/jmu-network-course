import { useEffect, useRef } from 'react';
import { CDMA_STATIONS, formatChipVector } from '../../data/multiplexing';

export type StationBit = 1 | -1 | 0;

interface CdmSimulationProps {
  stationBits: Record<'A' | 'B' | 'C', StationBit>;
  listenTarget: 'A' | 'B' | 'C';
  timeRef: React.MutableRefObject<number>;
  isPlaying: boolean;
  tick: number;
  isDark?: boolean;
}

export function CdmSimulation({
  stationBits,
  listenTarget,
  timeRef,
  isPlaying,
  tick,
  isDark = false,
}: CdmSimulationProps) {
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
          trackBg: '#111827',
          sumTrackBg: '#1e293b',
          boxBg: '#1e293b',
          boxStroke: '#334155',
          sweep: 'rgba(241,245,249,0.08)',
          barBg: '#020617',
          barText: '#cbd5e1',
        }
      : {
          textPrimary: '#0f172a',
          textMuted: '#64748b',
          textSub: '#475569',
          divider: '#e2e8f0',
          trackBg: '#f8fafc',
          sumTrackBg: '#f1f5f9',
          boxBg: '#f8fafc',
          boxStroke: '#cbd5e1',
          sweep: 'rgba(15,23,42,0.08)',
          barBg: '#0f172a',
          barText: '#cbd5e1',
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
      const activeChipFloat = (t * 0.95) % 4;
      const activeChipIdx = Math.floor(activeChipFloat);

      const padX = Math.max(18, width * 0.03);
      const innerW = width - padX * 2;

      const encoded: Record<'A' | 'B' | 'C', number[]> = {
        A: CDMA_STATIONS[0].code.map((c) => c * stationBits.A),
        B: CDMA_STATIONS[1].code.map((c) => c * stationBits.B),
        C: CDMA_STATIONS[2].code.map((c) => c * stationBits.C),
      };

      const sumVec = [0, 1, 2, 3].map((i) => encoded.A[i] + encoded.B[i] + encoded.C[i]);
      const targetStation = CDMA_STATIONS.find((s) => s.id === listenTarget)!;
      const products = [0, 1, 2, 3].map((i) => sumVec[i] * targetStation.code[i]);
      const dotSum = products.reduce((a, b) => a + b, 0);
      const decodedVal = dotSum / 4;

      const leftLabelW = Math.min(138, innerW * 0.24);
      const waveX = padX + leftLabelW + 10;
      const waveW = innerW - leftLabelW - 10;
      const chipW = waveW / 4;

      const drawChipRow = (
        yCenter: number,
        ampPx: number,
        maxScale: number,
        vec: number[],
        color: string,
        labelTitle: string,
        labelSub: string,
        isSum = false,
      ) => {
        ctx.textAlign = 'left';
        ctx.font = '600 12px "IBM Plex Mono", "Noto Sans SC", monospace';
        ctx.fillStyle = color;
        ctx.fillText(labelTitle, padX, yCenter - 3);
        ctx.font = '400 10px "IBM Plex Mono", "Noto Sans SC", monospace';
        ctx.fillStyle = pal.textMuted;
        ctx.fillText(labelSub, padX, yCenter + 13);

        ctx.fillStyle = isSum ? pal.sumTrackBg : pal.trackBg;
        ctx.beginPath();
        ctx.roundRect(waveX, yCenter - ampPx - 4, waveW, (ampPx + 4) * 2, 6);
        ctx.fill();

        ctx.fillStyle = isSum ? pal.sweep : `${color}20`;
        ctx.fillRect(waveX + activeChipIdx * chipW, yCenter - ampPx - 4, chipW, (ampPx + 4) * 2);

        ctx.strokeStyle = pal.boxStroke;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(waveX, yCenter);
        ctx.lineTo(waveX + waveW, yCenter);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = color;
        ctx.lineWidth = isSum ? 2.6 : 2;
        ctx.beginPath();
        vec.forEach((v, i) => {
          const x1 = waveX + i * chipW + 2;
          const x2 = waveX + (i + 1) * chipW - 2;
          const y = yCenter - (v / maxScale) * ampPx;
          if (i === 0) ctx.moveTo(x1, y);
          else ctx.lineTo(x1, y);
          ctx.lineTo(x2, y);
        });
        ctx.stroke();

        vec.forEach((v, i) => {
          const cx = waveX + i * chipW + chipW / 2;
          const y = yCenter - (v / maxScale) * ampPx;
          const text = v > 0 ? `+${v}` : `${v}`;
          ctx.textAlign = 'center';
          ctx.font =
            i === activeChipIdx
              ? '600 11px "IBM Plex Mono", monospace'
              : '500 10px "IBM Plex Mono", monospace';
          ctx.fillStyle = i === activeChipIdx ? pal.textPrimary : color;
          ctx.fillText(text, cx, v >= 0 ? y - 6 : y + 13);
        });
      };

      ctx.font = '500 11px "IBM Plex Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = pal.textMuted;
      ctx.textAlign = 'left';
      ctx.fillText('1. 各站码片发送信号（同时、同频叠加）', padX, 18);
      ctx.textAlign = 'right';
      ctx.fillText(`当前计算第 ${activeChipIdx + 1} 码片`, width - padX, 18);

      CDMA_STATIONS.forEach((st, idx) => {
        const bit = stationBits[st.id];
        const bitLabel = bit === 1 ? '发 1 (原码)' : bit === -1 ? '发 0 (反码)' : '静默 (全 0)';
        drawChipRow(
          60 + idx * 54,
          17,
          1.2,
          encoded[st.id],
          bit === 0 ? pal.textMuted : st.color,
          `${st.name} · ${bitLabel}`,
          formatChipVector(encoded[st.id]),
        );
      });

      ctx.strokeStyle = 'rgba(148,163,184,0.22)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const x = waveX + i * chipW;
        ctx.beginPath();
        ctx.moveTo(x, 38);
        ctx.lineTo(x, 260);
        ctx.stroke();
      }

      drawChipRow(
        234,
        24,
        3.2,
        sumVec,
        pal.textPrimary,
        '共享信道合成波 S',
        `A+B+C = ${formatChipVector(sumVec)}`,
        true,
      );

      const decTop = 286;
      ctx.strokeStyle = pal.divider;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, decTop - 8);
      ctx.lineTo(width - padX, decTop - 8);
      ctx.stroke();

      ctx.font = '500 11px "IBM Plex Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = pal.textSub;
      ctx.textAlign = 'left';
      ctx.fillText(
        `2. 接收端内积解调（用 ${targetStation.name} 码片 ${formatChipVector(targetStation.code)} 筛选）`,
        padX,
        decTop + 10,
      );

      const boxY = decTop + 26;
      const boxGap = 10;
      const boxW = (innerW - boxGap * 3) / 4;
      const boxH = 52;

      for (let i = 0; i < 4; i++) {
        const bx = padX + i * (boxW + boxGap);
        const isCurrent = i === activeChipIdx;
        ctx.fillStyle = isCurrent
          ? isDark
            ? `${targetStation.color}28`
            : targetStation.softBg
          : pal.boxBg;
        ctx.strokeStyle = isCurrent ? targetStation.color : pal.boxStroke;
        ctx.lineWidth = isCurrent ? 2 : 1;
        ctx.beginPath();
        ctx.roundRect(bx, boxY, boxW, boxH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.font = '500 11px "IBM Plex Mono", monospace';
        ctx.fillStyle = pal.textSub;
        const sStr = sumVec[i] > 0 ? `+${sumVec[i]}` : `${sumVec[i]}`;
        const cStr =
          targetStation.code[i] > 0 ? `+${targetStation.code[i]}` : `${targetStation.code[i]}`;
        ctx.fillText(`(${sStr}) × (${cStr})`, bx + boxW / 2, boxY + 20);

        ctx.font = '600 14px "IBM Plex Mono", monospace';
        ctx.fillStyle =
          products[i] > 0
            ? isDark
              ? '#34d399'
              : '#059669'
            : products[i] < 0
              ? '#f43f5e'
              : pal.textMuted;
        ctx.fillText(`= ${products[i] > 0 ? `+${products[i]}` : products[i]}`, bx + boxW / 2, boxY + 40);
      }

      const resY = boxY + boxH + 14;
      const resultText =
        decodedVal === 1
          ? `还原结果：比特 1（${targetStation.name} 正在发 1）`
          : decodedVal === -1
            ? `还原结果：比特 0（${targetStation.name} 正在发 0）`
            : `还原结果：静默（${targetStation.name} 未发送）`;

      ctx.fillStyle = pal.barBg;
      ctx.beginPath();
      ctx.roundRect(padX, resY, innerW, 42, 8);
      ctx.fill();

      ctx.font = '500 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = pal.barText;
      ctx.textAlign = 'left';
      const sumTerms = products.map((p) => (p >= 0 ? `+${p}` : `${p}`)).join(' ');
      ctx.fillText(
        `规格化内积 = (${sumTerms}) ÷ 4 = ${decodedVal > 0 ? `+${decodedVal}` : decodedVal}`,
        padX + 14,
        resY + 25,
      );

      ctx.font = '600 12px "Noto Sans SC", sans-serif';
      ctx.fillStyle =
        decodedVal === 1 ? '#38bdf8' : decodedVal === -1 ? '#fda4af' : '#e2e8f0';
      ctx.textAlign = 'right';
      ctx.fillText(resultText, width - padX - 14, resY + 25);

      ctx.restore();

      if (isPlaying) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isDark, isPlaying, listenTarget, stationBits, tick, timeRef]);

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <canvas ref={canvasRef} className="block w-full" aria-label="码分复用 CDM / CDMA 实时动画演示" />
    </div>
  );
}
