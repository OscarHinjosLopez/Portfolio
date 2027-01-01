/** Plano de demostración. Las distancias son esquemáticas y los tiempos, sintéticos. */
export type Station = { id: string; name: string; x: number; y: number; lift: boolean };
export type Line = { id: string; name: string; color: string; stops: string[]; minutes: number[] };

const stop = (id: string, name: string, x: number, y: number, lift = true): Station => ({
  id,
  name,
  x,
  y,
  lift,
});

export const stops = [
  stop('at', 'Ateneo', 88, 140),
  stop('bl', 'Bulevar', 209, 140),
  stop('ar', 'Arcos', 300, 231),
  stop('ce', 'Central', 408, 339),
  stop('bo', 'Bolsa', 522, 339, false),
  stop('te', 'Teatro', 644, 339),
  stop('ma', 'Marina', 808, 339),
  stop('fa', 'Faro', 915, 232),
  stop('no', 'Norte', 408, 65),
  stop('so', 'Sol', 408, 169, false),
  stop('ra', 'Rastro', 408, 461),
  stop('ri', 'Ribera', 512, 565),
  stop('su', 'Sur', 647, 565),
  stop('mu', 'Museo', 772, 565),
  stop('al', 'Alameda', 77, 461),
  stop('ve', 'Vega', 189, 461, false),
  stop('pl', 'Plaza', 293, 461),
  stop('pa', 'Parque', 522, 461),
  stop('ja', 'Jardín', 644, 198),
  stop('mo', 'Monte', 777, 65),
  stop('sa', 'San Luis', 107, 647),
  stop('ol', 'Olivos', 293, 569),
  stop('ca', 'Campo', 293, 339),
  stop('es', 'Este', 808, 461),
  stop('cr', 'Cruce', 522, 225),
  stop('po', 'Puerto', 916, 569),
  stop('ro', 'Rosas', 293, 647),
];

const line = (id: string, name: string, color: string, path: string, minutes: number[]): Line => ({
  id,
  name,
  color,
  stops: path.split(' '),
  minutes,
});

export const lines = [
  line('1', 'Ateneo – Faro', '#db321f', 'at bl ar ce bo te ma fa', [3, 2, 4, 2, 2, 3, 3]),
  line('2', 'Norte – Museo', '#2051d1', 'no so ce ra ri su mu', [3, 4, 3, 2, 3, 3]),
  line('3', 'Alameda – Monte', '#087967', 'al ve pl ra pa te ja mo', [2, 2, 2, 2, 3, 3, 3]),
  line(
    '4',
    'San Luis – Puerto',
    '#8a4ab4',
    'sa ro ol pl ca ar so ja ma es po',
    [3, 2, 3, 3, 2, 6, 5, 4, 2, 2],
  ),
  line('5', 'Olivos – Jardín', '#ad5700', 'ol ri pa bo cr ja', [4, 3, 2, 2, 3]),
];

export function station(id: string): Station {
  const match = stops.find((s) => s.id === id);
  if (!match) throw new RangeError('Estación desconocida');
  return match;
}

export type Leg = { line: Line; stops: Station[]; minutes: number; direction: string };
export type Journey = { legs: Leg[]; minutes: number; count: number };
export type Options = { direct: boolean; accessible: boolean; closed: string };
export const transfer = 4;
type State = Journey & { id: string; last: string };

/**
 * Dijkstra sobre pares (estación, línea de llegada). Dos viajes que alcanzan la
 * misma estación por líneas distintas no tienen el mismo coste de continuación.
 * Para minimizar cambios usamos orden lexicográfico, sin penalizaciones arbitrarias.
 */
export function plan(from: string, to: string, options: Options): Journey | null {
  const allowed = (id: string) => !options.accessible || station(id).lift;
  if (!allowed(from) || !allowed(to)) return null;
  const queue: State[] = [{ id: from, last: '', minutes: 0, count: 0, legs: [] }];
  const visited = new Set<string>();
  const compare = (a: State, b: State) => {
    const time = a.minutes - b.minutes;
    const changes = a.legs.length - b.legs.length;
    return options.direct ? changes || time : time || changes;
  };
  while (queue.length) {
    queue.sort(compare);
    const current = queue.shift()!;
    const key = current.id + '/' + current.last;
    if (visited.has(key)) continue;
    visited.add(key);
    if (current.id === to) return current;
    for (const route of lines) {
      const i = route.stops.indexOf(current.id);
      if (i < 0 || route.id === options.closed) continue;
      const same = current.last === route.id;
      // Sin ascensor es posible seguir en el tren, pero no cambiar de línea.
      if (!same && !allowed(current.id)) continue;
      for (const delta of [-1, 1]) {
        const id = route.stops[i + delta];
        if (!id) continue;
        const cost = route.minutes[Math.min(i, i + delta)];
        const direction = station(
          delta > 0 ? route.stops[route.stops.length - 1] : route.stops[0],
        ).name;
        const legs = current.legs.slice();
        const prev = same ? legs.pop() : undefined;
        legs.push({
          line: route,
          direction,
          stops: [...(prev?.stops ?? [station(current.id)]), station(id)],
          minutes: (prev?.minutes ?? 0) + cost,
        });
        queue.push({
          id,
          last: route.id,
          legs,
          count: current.count + 1,
          minutes: current.minutes + cost + (same || !current.last ? 0 : transfer),
        });
      }
    }
  }
  return null;
}
