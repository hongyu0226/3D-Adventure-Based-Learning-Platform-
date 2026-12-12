import type { LessonGraphic } from '../../types/learniverse';

function ringPoint(fraction: number, radius: number) {
  const angle = fraction * Math.PI * 2 - Math.PI / 2;
  return [60 + Math.cos(angle) * radius, 60 + Math.sin(angle) * radius];
}

function routePoint(shape: 'line' | 'circle' | 'square', fraction: number) {
  if (shape === 'line') return [10 + 300 * fraction, 25];
  if (shape === 'circle') return ringPoint(fraction, 45);
  const corners = [[15, 15], [105, 15], [105, 105], [15, 105], [15, 15]];
  const side = Math.min(3, Math.floor(fraction * 4));
  const along = fraction * 4 - side;
  return corners[side].map((v, i) => v + along * (corners[side + 1][i] - v));
}

export function LessonMathGraphic({ graphic }: { graphic: LessonGraphic }) {
  switch (graphic.kind) {
    case 'sectors':
      return <div className="flex flex-wrap justify-center gap-6">
        {graphic.angles.map((angle, i) => {
          const radians = angle * Math.PI / 180;
          const arc = `M 105 60 A 45 45 0 ${angle > 180 ? 1 : 0} 0 ${60 + 45 * Math.cos(radians)} ${60 - 45 * Math.sin(radians)}`;
          return <figure key={i} className="text-center">
            <svg viewBox="0 0 120 120" className="w-28 mx-auto" role="img" aria-label={`${angle}° 扇形`}>
              <circle cx="60" cy="60" r="45" fill="white" stroke="#b19665" strokeDasharray="3 3" />
              <path d={`${arc} L 60 60 Z`} fill="#ffe396" stroke={graphic.perimeter ? '#d46121' : '#aa8b50'} strokeWidth={graphic.perimeter ? 3 : 1} />
              <path d={arc} pathLength="1" className="lesson-trace" fill="none" stroke="#206faf" strokeWidth="4" />
              <circle cx="60" cy="60" r="2" fill="#704719" />
            </svg>
            <figcaption>{angle}°{graphic.radius && ` · 半徑 ${graphic.radius}`}</figcaption>
            {graphic.perimeter && <small>藍色弧線 ＋ 兩條橘色半徑</small>}
          </figure>;
        })}
      </div>;
    case 'circles': {
      const diameters = graphic.measures.map(m => m.value * (m.label === '半徑' ? 2 : 1) * ({ 公尺: 1000, 公分: 10, 毫米: 1 }[m.unit] ?? 1));
      return <div className="flex flex-wrap justify-center gap-4">
        {graphic.measures.map((m, i) => {
          const r = 44 * diameters[i] / Math.max(...diameters);
          const x = m.label === '半徑' ? 55 : 55 - r;
          return <figure className="text-center" key={i}>
            <svg viewBox="0 0 110 110" className="w-28" role="img" aria-label={`${m.label} ${m.value} ${m.unit}`}>
              <circle cx="55" cy="55" r={r} fill="#fff4ca" stroke="#b27d21" strokeWidth="2" />
              <path d={`M ${x} 55 H ${55 + r}`} pathLength="1" className="lesson-trace" stroke="#c64629" strokeWidth="4" />
              <circle cx="55" cy="55" r="2.5" fill="#583710" />
            </svg>
            <figcaption>{m.label} {m.value} {m.unit}</figcaption>
          </figure>;
        })}
      </div>;
    }
    case 'bars': {
      const max = Math.max(...graphic.rows.map(row => row.value));
      return <div className="space-y-3">{graphic.rows.map((row, i) => (
        <div key={i} className="grid grid-cols-[6rem_1fr_auto] items-center gap-3">
          <span>{row.label}</span><div style={{ width: `${row.value / max * 100}%` }}>
            <div className={`lesson-grow h-5 rounded ${i ? 'bg-amber-500' : 'bg-sky-500'}`} />
          </div><span>{row.display}</span>
        </div>
      ))}</div>;
    }
    case 'route': {
      const { shape, distances, unit } = graphic;
      const closed = shape !== 'line';
      const length = distances[distances.length - 1];
      const stops = (closed ? distances.slice(0, -1) : distances).filter((_, i) =>
        closed || ((i !== 0 || graphic.startMarked) && (i !== distances.length - 1 || graphic.endMarked)));
      return <figure className="text-center">
        <svg viewBox={closed ? '0 0 120 120' : '0 0 320 50'} className={closed ? 'h-32 w-full' : 'h-16 w-full'} role="img" aria-label={`${distances.length - 1} 個間隔，${stops.length} 個設置點`}>
          {shape === 'circle' ? <circle cx="60" cy="60" r="45" fill="none" stroke="#9f8253" strokeWidth="2" /> :
            <polyline points={distances.map(d => routePoint(shape, d / length).join(',')).join(' ')} fill="none" stroke="#9f8253" strokeWidth="2" />}
          {stops.map((d, i) => {
            const [cx, cy] = routePoint(shape, d / length);
            return <circle key={d} cx={cx} cy={cy} r={closed ? 3.2 : 4.3} fill="#28815a" className="lesson-appear" style={{ animationDelay: `${i * 75}ms` }} />;
          })}
        </svg>
        <figcaption>{unit && `全長 ${length} ${unit} · `}{distances.length - 1} 個間隔 · {stops.length} 個設置點</figcaption>
        {!closed && (!graphic.startMarked || !graphic.endMarked) && <small>起點{graphic.startMarked ? '設置' : '不設'}，終點{graphic.endMarked ? '設置' : '不設'}</small>}
      </figure>;
    }
    case 'sequence':
      return <div className="flex flex-wrap items-center justify-center gap-2">{graphic.terms.map((t, i) => (
        <span className="lesson-number-chip lesson-scene-node" key={i} style={{ animationDelay: `${i * 240}ms` }}>{t}</span>
      ))}</div>;
    case 'coordinates': {
      const { x, y, factor } = graphic;
      const size = Math.ceil(Math.max(x, y, x * factor, y * factor, 1));
      const spacing = 96 / size;
      const sx = (value: number) => 12 + value * spacing;
      const sy = (value: number) => 108 - value * spacing;
      return <figure className="text-center">
        <svg viewBox="0 0 122 122" className="h-36 w-full" role="img" aria-label={`從原點放大，(${x}, ${y}) 對應到 (${x * factor}, ${y * factor})`}>
          {Array.from({ length: size + 1 }, (_, i) => <path key={i} d={`M ${sx(i)} 12 V 108 M 12 ${sy(i)} H 108`} fill="none" stroke={i ? '#e2d6bc' : '#6b5a43'} />)}
          <path d={`M 12 108 L ${sx(x * factor)} ${sy(y * factor)}`} className="lesson-trace" pathLength="1" stroke="#b87824" strokeWidth="2" />
          <circle cx={sx(x)} cy={sy(y)} r="3" fill="#286a9a" />
          <circle cx={sx(x * factor)} cy={sy(y * factor)} r="3" fill="#b75618" className="lesson-appear" style={{ animationDelay: '650ms' }} />
          <text x="4" y="117" fontSize="8">O</text><text x="112" y="109" fontSize="8">x</text><text x="9" y="8" fontSize="8">y</text>
        </svg>
        <figcaption>({x}, {y}) → ({x * factor}, {y * factor})</figcaption>
      </figure>;
    }
    case 'rectangles': {
      const { width, height, unit, factor } = graphic;
      const pixels = 90 / (Math.max(width, height) * Math.max(1, factor));
      return <div className="flex flex-wrap justify-center gap-6">
        {[1, factor].map((scale, i) => <figure className="text-center" key={i}>
          <svg viewBox="0 0 100 100" className="w-24" role="img" aria-label={`長 ${width * scale} ${unit}、寬 ${height * scale} ${unit}`}>
            <rect x="5" y={95 - height * scale * pixels} width={width * scale * pixels} height={height * scale * pixels}
              pathLength="1" className="lesson-trace" fill={i ? '#def2d9' : '#dfedff'} stroke={i ? '#47834a' : '#3478a2'} strokeWidth="2" />
          </svg>
          <figcaption>{i ? `${factor} 倍` : '原圖'} · {width * scale} × {height * scale} {unit}</figcaption>
        </figure>)}
      </div>;
    }
    case 'choices':
      return <div className="flex flex-wrap items-center justify-center gap-4">{graphic.groups.map((group, i) => (
        <div className="flex items-center gap-4" key={i}>
          {i > 0 && <span>×</span>}
          <div className="text-center lesson-scene-node" style={{ animationDelay: `${i * 350}ms` }}>
            <div>{group.label}</div>
            <div className="mt-1 flex gap-1 justify-center" aria-label={`${group.count} 種選擇`}>
              {Array.from({ length: group.count }, (_, j) => <span key={j} className="block h-3 w-3 rounded-full bg-amber-500" />)}
            </div>
            <small>{group.count} 種選擇</small>
          </div>
        </div>
      ))}</div>;
    case 'pairs': {
      const points = Array.from({ length: graphic.count }, (_, i) => ringPoint(i / graphic.count, 46));
      return <figure className="text-center">
        <svg viewBox="0 0 120 120" className="h-32 w-full" role="img" aria-label={`${graphic.count} 個點，每一對只連一條線`}>
          {points.flatMap(([x,y], i) => points.slice(i + 1).map(([x2,y2], j) => (
            <path key={`${i}-${j}`} d={`M ${x} ${y} L ${x2} ${y2}`} pathLength="1" stroke="#b2863e" fill="none" className="lesson-trace" style={{ animationDelay: `${i * 220 + j * 90}ms` }} />
          )))}
          {points.map(([cx,cy], i) => <circle key={i} cx={cx} cy={cy} r="4" fill="#267c68" />)}
        </svg>
        <figcaption>每個點代表{graphic.label === '同學' ? '一位同學' : graphic.label === '球隊' ? '一支球隊' : `一種${graphic.label}`}，每條線代表一組配對</figcaption>
      </figure>;
    }
    case 'map':
      return <div className="flex flex-wrap items-center justify-center gap-4">{graphic.scales.map((scale, i) => (
        <div key={i} className="lesson-scene-node rounded-xl border border-amber-200 p-3 text-center">
          <div>{scale.label}</div><div>圖上 1 公分 ↔ 實際 {scale.denominator.toLocaleString('en-US')} 公分</div>
        </div>
      ))}</div>;
  }
}
