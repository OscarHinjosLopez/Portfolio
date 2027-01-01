export type Mode = 'Órbita' | 'Umbral' | 'Pulso';
export type Print = {
  title: string;
  caption: string;
  mode: Mode;
  palette: number;
  density: number;
  angle: number;
  centerX: number;
  centerY: number;
};
export const palettes = [
  { title: 'Mandarina', paper: '#ff592b', ink: '#191711', mark: '#fff5dc' },
  { title: 'Ultramar', paper: '#213fdc', ink: '#f5f3df', mark: '#bdff4a' },
  { title: 'Crema', paper: '#f3e8cd', ink: '#213537', mark: '#dd3e17' },
  { title: 'Musgo', paper: '#c4e15a', ink: '#18251c', mark: '#fbfff3' },
  { title: 'Ciruela', paper: '#441345', ink: '#ffb1d0', mark: '#ff8039' },
  { title: 'Carbón', paper: '#171819', ink: '#f6f1dc', mark: '#ff623c' },
];
export const presets: Print[] = [
  {
    title: 'FORMA',
    caption: 'ESTUDIOS DE MOVIMIENTO',
    mode: 'Órbita',
    palette: 0,
    density: 28,
    angle: -28,
    centerX: 38,
    centerY: -10,
  },
  {
    title: 'LÍMITE',
    caption: 'ARQUITECTURAS IMPOSIBLES',
    mode: 'Umbral',
    palette: 1,
    density: 20,
    angle: 12,
    centerX: -26,
    centerY: -52,
  },
  {
    title: 'ONDA',
    caption: 'FRECUENCIA Y MATERIA',
    mode: 'Pulso',
    palette: 2,
    density: 27,
    angle: -9,
    centerX: 10,
    centerY: 23,
  },
];

export type Ellipse = { kind: 'ring'; x: number; y: number; rx: number; ry: number; tilt: number };
export type Stroke = { kind: 'line'; d: string };
export function shapes(print: Print): (Ellipse | Stroke)[] {
  const { density, mode, centerX: x, centerY: y } = print;
  return Array.from({ length: density }, (_, i): Ellipse | Stroke => {
    const t = i / (density - 1);
    const phase = Math.PI * t;
    if (mode === 'Órbita') {
      return {
        kind: 'ring',
        x: (t - 0.5) * x * 2.7,
        y: (t - 0.5) * y * 2.7,
        rx: 260 - 48 * Math.sin(phase),
        ry: 83 + 58 * Math.sin(phase),
        tilt: t * 162 + y * 0.35,
      };
    }
    if (mode === 'Umbral') {
      const r = 285 - t * 265;
      const cx = x * t * 1.9,
        cy = 10 + y * t * 1.9;
      return {
        kind: 'line',
        d: ['M', cx - r, 490, 'V', cy, 'a', r, r, 0, 0, 1, r * 2, 0, 'V', 490].join(' '),
      };
    }
    const offset = (t - 0.5) * 670;
    const wave: string[] = [];
    for (let j = -520; j <= 520; j += 5) {
      const delta = (j - x * 2.4) / 167;
      const top =
        offset - (124 + y) * Math.cos(phase * 1.4 + delta) * Math.exp(-delta * delta * 0.7);
      wave.push((j === -520 ? 'M' : 'L') + j + ' ' + top.toFixed(2));
    }
    return { kind: 'line', d: wave.join(' ') };
  });
}

// Variations affect the drawing only. The visitor's text is retained.
export function variation(p: Print, random = Math.random): Print {
  const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  return {
    ...p,
    density: int(12, 40),
    angle: int(-90, 90),
    centerX: int(-86, 86),
    centerY: int(-86, 86),
    palette: (p.palette + int(1, palettes.length - 1)) % palettes.length,
  };
}

export type History = { past: Print[]; present: Print; future: Print[]; start?: Print };
export type Action =
  { type: 'edit'; value: Partial<Print> } | { type: 'start' | 'finish' | 'undo' | 'redo' };
export const initial = (p: Print): History => ({ past: [], present: p, future: [] });
export function history(state: History, action: Action): History {
  const { past, present, future, start } = state;
  switch (action.type) {
    case 'start':
      return start ? state : { ...state, start: present };
    case 'edit': {
      const next = { ...present, ...action.value };
      if (JSON.stringify(present) === JSON.stringify(next)) return state;
      return start
        ? { ...state, present: next }
        : { past: [...past.slice(-49), present], present: next, future: [] };
    }
    case 'finish':
      if (!start) return state;
      return JSON.stringify(start) === JSON.stringify(present)
        ? { past, present, future }
        : { past: [...past.slice(-49), start], present, future: [] };
    case 'undo': {
      if (start) return history(history(state, { type: 'finish' }), action);
      if (!past.length) return state;
      return {
        past: past.slice(0, -1),
        present: past[past.length - 1],
        future: [present, ...future],
      };
    }
    case 'redo':
      if (start) return history(history(state, { type: 'finish' }), action);
      return !future.length
        ? state
        : { past: [...past, present], present: future[0], future: future.slice(1) };
  }
}
