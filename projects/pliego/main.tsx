import { StrictMode, useEffect, useReducer, useRef, useState, type PointerEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { initial, history, palettes, presets, variation, type Print } from './art';
import { Drawing, Poster } from './Poster';
import { exportPoster } from './export';
import './style.css';

const controls = [
  ['density', 'Repeticiones', 8, 48],
  ['angle', 'Rotación', -180, 180],
  ['centerX', 'Eje horizontal', -100, 100],
  ['centerY', 'Eje vertical', -100, 100],
] as const;
const origin = (v: number) => Math.max(-100, Math.min(100, Math.round(v)));

function Studio() {
  const [{ past, present: p, future }, dispatch] = useReducer(history, presets[0], initial);
  const svg = useRef<SVGSVGElement>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const edit = (value: Partial<Print>) => {
    setMessage('');
    dispatch({ type: 'edit', value });
  };
  const start = () => dispatch({ type: 'start' });
  const finish = () => dispatch({ type: 'finish' });

  useEffect(() => {
    const keyboard = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z') return;
      if (e.target instanceof HTMLInputElement && e.target.type === 'text') return;
      e.preventDefault();
      dispatch({ type: e.shiftKey ? 'redo' : 'undo' });
    };
    window.addEventListener('keydown', keyboard);
    return () => window.removeEventListener('keydown', keyboard);
  }, []);

  const drawAt = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - (box.height * 498) / 960;
    const r = (-p.angle * Math.PI) / 180;
    const scale = 360 / box.width;
    edit({
      centerX: origin(scale * (x * Math.cos(r) - y * Math.sin(r))),
      centerY: origin(scale * (x * Math.sin(r) + y * Math.cos(r))),
    });
  };
  async function save(format: 'svg' | 'png') {
    if (!svg.current || busy) return;
    setBusy(true);
    setMessage('Preparando archivo…');
    try {
      await exportPoster(svg.current, format);
      setMessage('Descarga solicitada · ' + format.toUpperCase());
    } catch {
      setMessage('No se pudo exportar. Prueba otro formato.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header>
        <h1>
          <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32">
            <path d="M1 1h22l8 8v22H1z" fill="#ff592b" />
            <path d="M1 31 22 10h9L10 31M1 18 18 1h5L1 23" fill="currentColor" />
          </svg>
          Pliego
        </h1>
        <div className="history">
          <button
            title="Deshacer (Ctrl + Z)"
            aria-label="Deshacer"
            disabled={!past.length}
            onClick={() => dispatch({ type: 'undo' })}
          >
            ↶
          </button>
          <button
            title="Rehacer (Ctrl + Mayús + Z)"
            aria-label="Rehacer"
            disabled={!future.length}
            onClick={() => dispatch({ type: 'redo' })}
          >
            ↷
          </button>
        </div>
        <a href="/#work">← Porfolio</a>
      </header>
      <main>
        <section className="workspace" aria-label="Mesa de trabajo">
          <div
            className="paper"
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              start();
              drawAt(e);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) drawAt(e);
            }}
            onLostPointerCapture={finish}
          >
            <Poster design={p} svgRef={svg} />
          </div>
          <p>Arrastra sobre el cartel para mover el dibujo.</p>
        </section>
        <aside aria-label="Herramientas">
          <div className="section-title">
            <h2>Composición</h2>
            <button className="variation" onClick={() => edit(variation(p))}>
              ↝ Variación
            </button>
          </div>
          <div className="modes">
            {presets.map((item) => (
              <button
                key={item.mode}
                aria-pressed={p.mode === item.mode}
                onClick={() => edit({ ...item, title: p.title, caption: p.caption })}
              >
                <svg
                  viewBox="-320 -320 640 640"
                  aria-hidden="true"
                  style={{ background: palettes[item.palette].paper }}
                >
                  <Drawing design={{ ...item, density: 16 }} thumbnail />
                </svg>
                {item.mode}
              </button>
            ))}
          </div>
          <div className="swatches" role="group" aria-label="Paleta de color">
            {palettes.map(({ title, paper, ink }, i) => (
              <button
                key={title}
                aria-label={title}
                title={title}
                aria-pressed={p.palette === i}
                onClick={() => edit({ palette: i })}
              >
                <span
                  style={{
                    background: 'linear-gradient(135deg,' + paper + ' 60%,' + ink + ' 60%)',
                  }}
                />
              </button>
            ))}
          </div>
          <div className="options">
            {controls.map(([key, label, min, max]) => (
              <label key={key}>
                {label}{' '}
                <span>
                  {p[key]}
                  {key === 'angle' ? '°' : ''}
                </span>
                <input
                  type="range"
                  min={min}
                  max={max}
                  value={p[key]}
                  aria-label={label}
                  onPointerDown={start}
                  onPointerUp={finish}
                  onPointerCancel={finish}
                  onBlur={finish}
                  onChange={(e) => edit({ [key]: Number(e.target.value) })}
                />
              </label>
            ))}
          </div>
          <label>
            Título
            <input
              type="text"
              maxLength={14}
              value={p.title}
              onFocus={start}
              onBlur={finish}
              onChange={(e) => edit({ title: e.target.value })}
            />
          </label>
          <label>
            Pie de cartel
            <input
              type="text"
              maxLength={36}
              value={p.caption}
              onFocus={start}
              onBlur={finish}
              onChange={(e) => edit({ caption: e.target.value })}
            />
          </label>
          <div className="downloads">
            <button disabled={busy} onClick={() => save('svg')}>
              SVG ↓
            </button>
            <button disabled={busy} onClick={() => save('png')}>
              Exportar PNG ↓
            </button>
          </div>
          <p role="status">{message || 'SVG vectorial · PNG de 2160 × 2880 px'}</p>
          <div className="bottom">
            <button onClick={() => edit(presets[0])}>Restablecer</button>
            <a href="https://github.com/OscarHinjosLopez/Portfolio/tree/main/projects/pliego">
              Código ↗
            </a>
          </div>
        </aside>
      </main>
    </>
  );
}
createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <Studio />
  </StrictMode>,
);
