import { useEffect, useRef } from 'react';
import { CHANNELS } from '../../data/multiplexing';

export enum TdmMode {
  SYNC = 'sync',
  STAT = 'stat',
}

interface TdmSimulationProps {
  mode: TdmMode;
  activeChannels: Record<'A' | 'B' | 'C' | 'D', boolean>;
  timeRef: React.MutableRefObject<number>;
  isPlaying: boolean;
  tick: number;
  isDark?: boolean;
}

interface FrameSlot {
  owner: 'A' | 'B' | 'C' | 'D' | null;
  label: string;
  color: string;
  softBg: string;
}

function buildFrame(
  mode: TdmMode,
  activeChannels: Record<'A' | 'B' | 'C' | 'D', boolean>,
  frameIdx: number,
  isDark: boolean,
): FrameSlot[] {
  const active = CHANNELS.filter((ch) => activeChannels[ch.id]);
  const emptyBg = isDark ? '#1e293b' : '#f1f5f9';
  if (mode === TdmMode.SYNC) {
    return CHANNELS.map((ch) => {
      if (!activeChannels[ch.id]) {
        return { owner: null, label: '空', color: '#94a3b8', softBg: emptyBg };
      }
      return {
        owner: ch.id,
        label: `${ch.shortLabel}${frameIdx + 1}`,
        color: ch.color,
        softBg: isDark ? `${ch.color}28` : ch.softBg,
      };
    });
  }

  if (active.length === 0) {
    return Array.from({ length: 4 }, () => ({
      owner: null,
      label: '空',
      color: '#94a3b8',
      softBg: emptyBg,
    }));
  }

  const slots: FrameSlot[] = [];
  for (let i = 0; i < 4; i++) {
    const pick = active[(frameIdx * 4 + i) % active.length];
    const seq = Math.floor((frameIdx * 4 + i) / active.length) + 1;
    slots.push({
      owner: pick.id,
      label: `${pick.shortLabel}${seq}`,
      color: pick.color,
      softBg: isDark ? `${pick.color}28` : pick.softBg,
    });
  }
  return slots;
}

export function TdmSimulation({
  mode,
  activeChannels,
  timeRef,
  isPlaying,
  tick,
  isDark = false,
}: TdmSimulationProps) {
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
          pipeBg: '#1e293b',
          pipeStroke: '#334155',
          cardBg: '#0f172a',
          emptyBg: '#1e293b',
          boxBg: '#e2e8f0',
          boxText: '#0f172a',
          boxSub: '#475569',
          ring: 'rgba(15,23,42,0.28)',
          highlight: '#f1f5f9',
        }
      : {
          textPrimary: '#0f172a',
          textMuted: '#64748b',
          textSub: '#475569',
          divider: '#e2e8f0',
          pipeBg: '#f1f5f9',
          pipeStroke: '#cbd5e1',
          cardBg: '#ffffff',
          emptyBg: '#e2e8f0',
          boxBg: '#0f172a',
          boxText: '#ffffff',
          boxSub: '#94a3b8',
          ring: 'rgba(255,255,255,0.22)',
          highlight: '#0f172a',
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
      const slotDuration = 0.72;
      const totalSlots = t / slotDuration;
      const currentSlotFloat = totalSlots % 4;
      const currentSlotIdx = Math.floor(currentSlotFloat);
      const frameNum = Math.floor(totalSlots / 4);
      const slotProgress = currentSlotFloat - currentSlotIdx;

      const padX = Math.max(18, width * 0.03);
      const innerW = width - padX * 2;

      const leftX = padX;
      const leftW = innerW * 0.22;
      const muxX = leftX + leftW + innerW * 0.04;
      const muxW = Math.max(54, innerW * 0.08);
      const pipeX = muxX + muxW;
      const pipeW = innerW * 0.32;
      const demuxX = pipeX + pipeW;
      const demuxW = muxW;
      const rightX = demuxX + demuxW + innerW * 0.04;
      const rightW = innerW * 0.22;

      const stageTop = 18;
      const laneTop = stageTop + 26;
      const laneH = 54;
      const pipeY = laneTop + laneH * 2;

      const currentFrame = buildFrame(mode, activeChannels, frameNum % 3, isDark);
      const activeSlotObj = currentFrame[currentSlotIdx];
      const activeOwner = activeSlotObj.owner;

      ctx.font = '500 11px "IBM Plex Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = pal.textMuted;
      ctx.textAlign = 'left';
      ctx.fillText('用户发送队列', leftX, stageTop);
      ctx.textAlign = 'center';
      ctx.fillText(
        mode === TdmMode.SYNC ? '共享信道（固定时隙）' : '共享信道（按需动态填入）',
        pipeX + pipeW / 2,
        stageTop,
      );
      ctx.textAlign = 'right';
      ctx.fillText('拆帧分发', rightX + rightW, stageTop);

      const pipeH = 64;
      ctx.fillStyle = pal.pipeBg;
      ctx.strokeStyle = pal.pipeStroke;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(pipeX, pipeY - pipeH / 2, pipeW, pipeH, 10);
      ctx.fill();
      ctx.stroke();

      CHANNELS.forEach((ch, idx) => {
        const cy = laneTop + laneH * idx + laneH / 2;
        const isActive = activeChannels[ch.id];
        const isSendingNow = activeOwner === ch.id;

        ctx.strokeStyle = isSendingNow ? ch.color : isActive ? pal.pipeStroke : pal.divider;
        ctx.lineWidth = isSendingNow ? 2.5 : 1.25;
        ctx.beginPath();
        ctx.moveTo(leftX + leftW, cy);
        ctx.lineTo(muxX, pipeY + (idx - 1.5) * 14);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(demuxX + demuxW, pipeY + (idx - 1.5) * 14);
        ctx.lineTo(rightX, cy);
        ctx.stroke();

        ctx.font = '600 11px "IBM Plex Mono", "Noto Sans SC", monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = isActive ? ch.color : pal.textMuted;
        ctx.fillText(isActive ? `${ch.label} · 有数据` : `${ch.label} · 空闲`, leftX, cy - 12);

        const boxW = Math.min(34, (leftW - 14) / 3.2);
        for (let b = 0; b < 3; b++) {
          const bx = leftX + b * (boxW + 5);
          const by = cy - 4;
          if (isActive) {
            ctx.fillStyle = b === 2 && isSendingNow ? ch.color : isDark ? `${ch.color}25` : ch.softBg;
            ctx.strokeStyle = ch.color;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(bx, by, boxW, 20, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = b === 2 && isSendingNow ? '#ffffff' : ch.color;
            ctx.textAlign = 'center';
            ctx.font = '600 10px "IBM Plex Mono", monospace';
            ctx.fillText(`${ch.shortLabel}${3 - b}`, bx + boxW / 2, by + 13.5);
          } else {
            ctx.strokeStyle = pal.pipeStroke;
            ctx.setLineDash([3, 3]);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(bx, by, boxW, 20, 4);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }

        ctx.font = '500 11px "IBM Plex Mono", "Noto Sans SC", monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = isSendingNow ? ch.color : isActive ? pal.textSub : pal.textMuted;
        ctx.fillText(
          isSendingNow ? '正在接收 ◀' : isActive ? '等待下一时隙' : '无数据',
          rightX + rightW,
          cy - 12,
        );

        const rxBoxW = rightW - 4;
        ctx.fillStyle = isSendingNow ? (isDark ? `${ch.color}25` : ch.softBg) : pal.cardBg;
        ctx.strokeStyle = isSendingNow ? ch.color : pal.divider;
        ctx.lineWidth = isSendingNow ? 1.8 : 1;
        ctx.beginPath();
        ctx.roundRect(rightX + 2, cy - 4, rxBoxW, 22, 5);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.fillStyle = isSendingNow ? ch.color : pal.textMuted;
        ctx.fillText(
          isSendingNow ? `收到 ${activeSlotObj.label}` : isActive ? '就绪' : '—',
          rightX + 2 + rxBoxW / 2,
          cy + 11,
        );
      });

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pipeX + 2, pipeY - pipeH / 2 + 2, pipeW - 4, pipeH - 4, 8);
      ctx.clip();

      const slotPx = (pipeW - 12) / 4;
      const scrollOffset = (t / slotDuration) * slotPx;

      for (let k = -2; k < 8; k++) {
        const globalIdx = Math.floor(totalSlots) - k;
        if (globalIdx < 0) continue;
        const fIdx = Math.floor(globalIdx / 4) % 3;
        const sIdx = ((globalIdx % 4) + 4) % 4;
        const slot = buildFrame(mode, activeChannels, fIdx, isDark)[sIdx];

        const x = pipeX + pipeW - 6 - (slotPx * (k + 1) + (scrollOffset % slotPx)) + slotPx;
        const y = pipeY - 21;
        const w = slotPx - 6;
        const h = 42;

        if (slot.owner) {
          ctx.fillStyle = slot.color;
          ctx.beginPath();
          ctx.roundRect(x, y, w, h, 6);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.font = '600 12px "IBM Plex Mono", monospace';
          ctx.fillText(slot.label, x + w / 2, y + (mode === TdmMode.STAT ? 20 : 25));
          if (mode === TdmMode.STAT) {
            ctx.font = '400 9px "Noto Sans SC", sans-serif';
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            ctx.fillText(`址:${slot.owner}`, x + w / 2, y + 34);
          }
        } else {
          ctx.fillStyle = pal.emptyBg;
          ctx.strokeStyle = pal.textMuted;
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(x, y, w, h, 6);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = pal.textMuted;
          ctx.textAlign = 'center';
          ctx.font = '500 11px "Noto Sans SC", sans-serif';
          ctx.fillText('空时隙', x + w / 2, y + 25);
        }
      }
      ctx.restore();

      const drawCommutator = (x: number, title: string, sub: string) => {
        ctx.fillStyle = pal.boxBg;
        ctx.beginPath();
        ctx.roundRect(x, pipeY - 56, muxW, 112, 10);
        ctx.fill();

        const cx = x + muxW / 2;
        const cy = pipeY - 12;
        ctx.strokeStyle = pal.ring;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 16, 0, Math.PI * 2);
        ctx.stroke();

        const targetIdx = activeOwner
          ? CHANNELS.findIndex((c) => c.id === activeOwner)
          : currentSlotIdx;
        const angle = -Math.PI * 0.42 + (targetIdx / 3) * Math.PI * 0.84;
        ctx.strokeStyle = activeOwner ? CHANNELS[targetIdx].color : pal.textMuted;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * 14, cy + Math.sin(angle) * 14);
        ctx.stroke();

        ctx.fillStyle = pal.boxText;
        ctx.textAlign = 'center';
        ctx.font = '600 11px "IBM Plex Mono", sans-serif';
        ctx.fillText(title, cx, pipeY + 26);
        ctx.fillStyle = pal.boxSub;
        ctx.font = '400 10px "Noto Sans SC", sans-serif';
        ctx.fillText(sub, cx, pipeY + 42);
      };

      drawCommutator(muxX, 'MUX', mode === TdmMode.SYNC ? '等速轮询' : '按需调度');
      drawCommutator(demuxX, 'DEMUX', mode === TdmMode.SYNC ? '时钟同步' : '读址分发');

      if (activeOwner) {
        const ownerIdx = CHANNELS.findIndex((c) => c.id === activeOwner);
        const startY = laneTop + laneH * ownerIdx + laneH / 2;
        const endY = pipeY + (ownerIdx - 1.5) * 14;
        const p = Math.min(1, slotProgress * 1.4);
        const px = leftX + leftW + (muxX - (leftX + leftW)) * p;
        const py = startY + (endY - startY) * p;
        ctx.fillStyle = CHANNELS[ownerIdx].color;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      const frameTop = 286;
      ctx.strokeStyle = pal.divider;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, frameTop - 12);
      ctx.lineTo(width - padX, frameTop - 12);
      ctx.stroke();

      const activeCount = CHANNELS.filter((ch) => activeChannels[ch.id]).length;
      const syncUtil = Math.round((activeCount / 4) * 100);
      const statUtil = activeCount === 0 ? 0 : 100;
      const displayedUtil = mode === TdmMode.SYNC ? syncUtil : statUtil;

      ctx.font = '500 11px "IBM Plex Mono", "Noto Sans SC", monospace';
      ctx.fillStyle = pal.textSub;
      ctx.textAlign = 'left';
      ctx.fillText(
        `当前第 ${(frameNum % 3) + 1} 帧时隙结构（每帧 4 个时隙 · 当前轮询第 ${currentSlotIdx + 1} 时隙）`,
        padX,
        frameTop + 6,
      );
      ctx.textAlign = 'right';
      ctx.fillStyle =
        displayedUtil === 100
          ? isDark
            ? '#34d399'
            : '#059669'
          : displayedUtil >= 50
            ? isDark
              ? '#fbbf24'
              : '#d97706'
            : '#f43f5e';
      ctx.fillText(
        `有效载荷利用率：${displayedUtil}%${
          mode === TdmMode.SYNC && displayedUtil < 100
            ? '（存在空闲浪费）'
            : mode === TdmMode.STAT && activeCount > 0
              ? '（动态塞满）'
              : ''
        }`,
        width - padX,
        frameTop + 6,
      );

      const gridY = frameTop + 26;
      const slotW = (innerW - 24) / 4;
      const slotH = 56;

      currentFrame.forEach((slot, idx) => {
        const sx = padX + idx * (slotW + 8);
        const isCurrent = idx === currentSlotIdx;
        ctx.fillStyle = slot.owner ? slot.softBg : pal.pipeBg;
        ctx.strokeStyle = isCurrent ? pal.highlight : slot.owner ? slot.color : pal.pipeStroke;
        ctx.lineWidth = isCurrent ? 2.2 : 1.2;
        if (!slot.owner) ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.roundRect(sx, gridY, slotW, slotH, 8);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.textAlign = 'center';
        ctx.font = '600 14px "IBM Plex Mono", monospace';
        ctx.fillStyle = slot.owner ? slot.color : pal.textMuted;
        ctx.fillText(slot.owner ? slot.label : '空时隙', sx + slotW / 2, gridY + 26);

        ctx.font = '400 10px "Noto Sans SC", sans-serif';
        ctx.fillStyle = pal.textMuted;
        ctx.fillText(
          slot.owner
            ? mode === TdmMode.STAT
              ? `时隙 ${idx + 1} · 含地址头 ${slot.owner}`
              : `时隙 ${idx + 1} · 固定归属 ${slot.owner}`
            : `时隙 ${idx + 1} · 白白浪费`,
          sx + slotW / 2,
          gridY + 44,
        );
      });

      ctx.font = '400 11px "Noto Sans SC", sans-serif';
      ctx.fillStyle = pal.textMuted;
      ctx.textAlign = 'left';
      ctx.fillText(
        mode === TdmMode.SYNC
          ? '试着关闭用户 B、D：同步 TDM 仍会保留空时隙；切换“统计 TDM”看看利用率变化 →'
          : '统计 TDM 只给有数据的用户分配时隙，因此每个数据包必须附带少量地址标识。',
        padX,
        gridY + slotH + 24,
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
  }, [activeChannels, isDark, isPlaying, mode, tick, timeRef]);

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <canvas ref={canvasRef} className="block w-full" aria-label="时分复用 TDM 实时动画演示" />
    </div>
  );
}
