import React, { useCallback, useEffect, useRef, useState } from 'react';
import { HandDrawnIcon } from './HandDrawnIcons';
import { ChevronDown, ChevronUp, Eraser, Maximize2, Minimize2, PenTool, RotateCcw, Trash2 } from 'lucide-react';
import { SoundService } from '../../services/SoundService';

const PEN_COLORS = [
  { id: 'blue', label: '藍筆', hex: '#1D4ED8' },
  { id: 'black', label: '黑筆', hex: '#1E293B' },
  { id: 'red', label: '紅筆', hex: '#DC2626' },
  { id: 'green', label: '綠筆', hex: '#059669' },
] as const;

interface MathScratchpadProps {
  /** 目前題目識別碼，換題時會自動清空上題的草稿筆記 */
  questionId: string;
}

/** 數學計算專用互動方格白板（支援滑鼠、觸控手寫與手寫筆直式列算） */
export const MathScratchpad: React.FC<MathScratchpadProps> = ({ questionId }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const lastMidRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<string[]>([]);
  const hasInkRef = useRef(false);

  const [isOpen, setIsOpen] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0].hex);
  const [lineWidth, setLineWidth] = useState<number>(3);
  const [hasInk, setHasInk] = useState(false);
  const [canUndo, setCanUndo] = useState(false);

  const pushSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || canvas.width === 0 || canvas.height === 0) return;
    try {
      const snap = canvas.toDataURL('image/png');
      const next = [...historyRef.current, snap].slice(-25);
      historyRef.current = next;
      setCanUndo(next.length > 0);
    } catch {
      // 忽略瀏覽器安全策略對空畫布快照的例外
    }
  }, []);

  const syncCanvasResolution = useCallback(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const rect = container.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width === targetW && canvas.height === targetH) return;

    // 尺寸變更（例如切換加大白板）時完整保留既有手寫計算筆跡
    let backupCanvas: HTMLCanvasElement | null = null;
    if (canvas.width > 0 && canvas.height > 0 && hasInkRef.current) {
      backupCanvas = document.createElement('canvas');
      backupCanvas.width = canvas.width;
      backupCanvas.height = canvas.height;
      const bctx = backupCanvas.getContext('2d');
      bctx?.drawImage(canvas, 0, 0);
    }

    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (backupCanvas) {
      ctx.drawImage(backupCanvas, 0, 0, rect.width, rect.height);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    syncCanvasResolution();
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(() => syncCanvasResolution());
    obs.observe(el);
    return () => obs.disconnect();
  }, [isOpen, expanded, syncCanvasResolution]);

  // 切換到新題目時清空白板並重設上一步紀錄
  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
    }
    historyRef.current = [];
    hasInkRef.current = false;
    setHasInk(false);
    setCanUndo(false);
  }, []);

  useEffect(() => {
    clearCanvas();
  }, [questionId, clearCanvas]);

  const getLocalPoint = (e: React.PointerEvent<HTMLCanvasElement>): { x: number; y: number } => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // 忽略部分裝置指標鎖定限制
    }
    syncCanvasResolution();
    pushSnapshot();

    const pt = getLocalPoint(e);
    drawingRef.current = true;
    lastPointRef.current = pt;
    lastMidRef.current = pt;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.fillStyle = tool === 'eraser' ? 'rgba(0,0,0,1)' : penColor;
      const radius = (tool === 'eraser' ? 20 : lineWidth) / 2;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (tool === 'pen') {
        hasInkRef.current = true;
        setHasInk(true);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !lastPointRef.current || !lastMidRef.current) return;

    const pt = getLocalPoint(e);
    const mid = {
      x: (lastPointRef.current.x + pt.x) / 2,
      y: (lastPointRef.current.y + pt.y) / 2,
    };

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = tool === 'eraser' ? 'rgba(0,0,0,1)' : penColor;
    ctx.lineWidth = tool === 'eraser' ? 22 : lineWidth;
    ctx.beginPath();
    ctx.moveTo(lastMidRef.current.x, lastMidRef.current.y);
    ctx.quadraticCurveTo(lastPointRef.current.x, lastPointRef.current.y, mid.x, mid.y);
    ctx.stroke();
    ctx.restore();

    lastPointRef.current = pt;
    lastMidRef.current = mid;
    if (tool === 'pen') setHasInk(true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    lastMidRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // 忽略釋放捕捉例外
    }
  };

  const handleUndo = () => {
    const snap = historyRef.current.pop();
    setCanUndo(historyRef.current.length > 0);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!snap) {
      clearCanvas();
      return;
    }

    const img = new Image();
    img.onload = () => {
      const rect = containerRef.current?.getBoundingClientRect();
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
      if (rect) {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      }
      if (historyRef.current.length === 0) {
        hasInkRef.current = false;
        setHasInk(false);
      }
    };
    img.src = snap;
    SoundService.playClick();
  };

  return (
    <div className="mb-4 rounded-2xl border-2 border-[#B9D3F8] bg-white shadow-sm overflow-hidden">
      {/* 白板工具列 */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-gradient-to-r from-[#EEF5FF] to-[#F4F9FF] border-b border-[#D5E4FA]">
        <button
          type="button"
          onClick={() => {
            SoundService.playClick();
            setIsOpen((v) => !v);
          }}
          className="inline-flex items-center gap-2 text-xs md:text-sm font-black text-[#1E3B78] cursor-pointer"
        >
          <span className="w-7 h-7 rounded-lg bg-[#3B82F6] text-white inline-flex items-center justify-center shadow-sm">
            <PenTool className="w-4 h-4" />
          </span>
          <span>計算紙白板（直式・繪圖驗算）</span>
          {isOpen ? <ChevronUp className="w-4 h-4 text-[#4C77C9]" /> : <ChevronDown className="w-4 h-4 text-[#4C77C9]" />}
        </button>

        {isOpen && (
          <div className="flex flex-wrap items-center gap-1.5">
            {/* 筆色圓點切換 */}
            <div className="flex items-center gap-1 bg-white/80 px-2 py-1 rounded-full border border-[#D4E2F8]">
              {PEN_COLORS.map((c) => {
                const active = tool === 'pen' && penColor === c.hex;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={c.label}
                    title={c.label}
                    onClick={() => {
                      SoundService.playClick();
                      setTool('pen');
                      setPenColor(c.hex);
                    }}
                    className={`w-5 h-5 rounded-full transition cursor-pointer ${
                      active ? 'ring-2 ring-offset-1 ring-[#3B82F6] scale-110' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>

            {/* 細筆 / 粗筆 */}
            <button
              type="button"
              onClick={() => {
                SoundService.playClick();
                setTool('pen');
                setLineWidth((w) => (w <= 3 ? 5.5 : 2.8));
              }}
              className="px-2.5 py-1 rounded-full text-xs font-black bg-white border border-[#D4E2F8] text-[#284B8C] hover:bg-sky-50 cursor-pointer"
            >
              {lineWidth > 3.5 ? '粗筆' : '細筆'}
            </button>

            {/* 橡皮擦 */}
            <button
              type="button"
              onClick={() => {
                SoundService.playClick();
                setTool((prev) => (prev === 'eraser' ? 'pen' : 'eraser'));
              }}
              className={`px-2.5 py-1 rounded-full text-xs font-black inline-flex items-center gap-1 border cursor-pointer transition ${
                tool === 'eraser'
                  ? 'bg-[#FFE4E6] border-[#F43F5E] text-[#9F1239]'
                  : 'bg-white border-[#D4E2F8] text-[#475569] hover:bg-slate-50'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              橡皮擦
            </button>

            {/* 上一步 */}
            <button
              type="button"
              disabled={!canUndo}
              onClick={handleUndo}
              className={`px-2.5 py-1 rounded-full text-xs font-black inline-flex items-center gap-1 border transition ${
                canUndo
                  ? 'bg-white border-[#D4E2F8] text-[#284B8C] hover:bg-sky-50 cursor-pointer'
                  : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              上一步
            </button>

            {/* 清除 */}
            <button
              type="button"
              onClick={() => {
                SoundService.playClick();
                clearCanvas();
              }}
              className="px-2.5 py-1 rounded-full text-xs font-black inline-flex items-center gap-1 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              清空
            </button>

            {/* 加大計算區 */}
            <button
              type="button"
              onClick={() => {
                SoundService.playClick();
                setExpanded((v) => !v);
              }}
              aria-label={expanded ? '縮小計算區' : '加大計算區'}
              title={expanded ? '縮小計算區' : '加大計算區'}
              className="p-1.5 rounded-full bg-white border border-[#D4E2F8] text-[#284B8C] hover:bg-sky-50 cursor-pointer"
            >
              {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}
      </div>

      {/* 手寫格線畫布區（以 CSS 淡藍方格為底，橡皮擦僅擦除筆跡不破壞格線） */}
      {isOpen && (
        <div
          ref={containerRef}
          className={`relative w-full transition-[height] duration-200 ${expanded ? 'h-[320px] md:h-[360px]' : 'h-[210px] md:h-[240px]'}`}
          style={{
            backgroundColor: '#FFFFFF',
            backgroundImage:
              'linear-gradient(to right, rgba(147, 197, 253, 0.24) 1px, transparent 1px), linear-gradient(to bottom, rgba(147, 197, 253, 0.24) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        >
          {!hasInk && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-1.5 text-xs md:text-sm font-bold text-[#94A3B8] select-none px-4 text-center tracking-wide">
              <HandDrawnIcon name="pencil" className="w-4 h-4 shrink-0" />
              <span>可用滑鼠或手指在此處書寫算式、列直式或畫圖幫助計算</span>
            </div>
          )}
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="block w-full h-full touch-none cursor-crosshair select-none"
          />
        </div>
      )}
    </div>
  );
};
