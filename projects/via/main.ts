import { Component, ChangeDetectionStrategy, computed, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { lines, stops, plan, station, transfer, type Station } from './network';

const points = (list: Station[]) => list.map((s) => s.x + ',' + s.y).join(' ');
const textBelow = new Set([
  'al',
  've',
  'bo',
  'mu',
  'su',
  'sa',
  'ro',
  'po',
  'es',
  'ol',
  'ri',
  'ca',
  'te',
  'ar',
  'ja',
]);
const network = lines.map((l) => ({ ...l, path: points(l.stops.map(station)) }));
const mapStops = stops.map((s) => ({
  ...s,
  offset: textBelow.has(s.id) ? 29 : -18,
  interchange: lines.filter((l) => l.stops.includes(s.id)).length > 1,
  side: [
    'ja',
    'ce',
    'pl',
    'so',
    'ca',
    'pa',
    'bo',
    'te',
    'ra',
    'ma',
    'ol',
    'ri',
    'cr',
    'es',
    'ar',
  ].includes(s.id),
}));

@Component({
  selector: 'via-app',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:resize)': 'setCompact()' },
})
class ViaApp {
  readonly network = network;
  readonly sorted = [...stops].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  readonly stops = mapStops;
  readonly points = points;
  readonly transfer = transfer;
  readonly from = signal('pl');
  readonly to = signal('ma');
  readonly pick = signal<'from' | 'to'>('from');
  readonly direct = signal(false);
  readonly accessible = signal(false);
  readonly closed = signal('');
  readonly accessibleWarning = computed(
    () => this.accessible() && (!station(this.from()).lift || !station(this.to()).lift),
  );
  readonly compact = signal(window.innerWidth < 650);
  readonly zoom = signal(1);
  readonly center = signal({ x: 500, y: 355 });
  readonly trip = computed(() =>
    plan(this.from(), this.to(), {
      direct: this.direct(),
      accessible: this.accessible(),
      closed: this.closed(),
    }),
  );
  readonly active = computed(
    () => new Set(this.trip()?.legs.flatMap((l) => l.stops.map((s) => s.id))),
  );
  readonly bounds = computed(() => {
    const w = 1000 / this.zoom();
    const h = 710 / this.zoom();
    return { w, h, x: this.center().x - w / 2, y: this.center().y - h / 2 };
  });
  readonly view = computed(() => {
    const { w, h, x, y } = this.bounds();
    return [x, y, w, h].join(' ');
  });
  private drag?: { x: number; y: number; cx: number; cy: number; units: number };
  private moved = false;

  setCompact() {
    this.compact.set(window.innerWidth < 650);
  }
  swap() {
    const old = this.from();
    this.from.set(this.to());
    this.to.set(old);
  }
  selectStop(id: string) {
    if (this.moved) return;
    if (this.pick() === 'from') this.from.set(id);
    else this.to.set(id);
    this.pick.update((v) => (v === 'from' ? 'to' : 'from'));
  }
  begin(event: PointerEvent) {
    this.moved = false;
    if (this.zoom() === 1 || !event.isPrimary) return;
    const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
    const units = Math.max(this.bounds().w / rect.width, this.bounds().h / rect.height);
    this.drag = {
      x: event.clientX,
      y: event.clientY,
      cx: this.center().x,
      cy: this.center().y,
      units,
    };
  }
  move(event: PointerEvent) {
    if (!this.drag || !event.isPrimary) return;
    const { x, y, cx, cy, units } = this.drag;
    const dx = x - event.clientX,
      dy = y - event.clientY;
    if (Math.hypot(dx, dy) < 4 && !this.moved) return;
    this.moved = true;
    (event.currentTarget as SVGSVGElement).setPointerCapture(event.pointerId);
    this.pan(cx + dx * units, cy + dy * units);
  }
  end() {
    this.drag = undefined;
  }
  key(event: KeyboardEvent) {
    if (this.zoom() === 1 || !event.key.startsWith('Arrow')) return;
    event.preventDefault();
    const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
    const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
    this.pan(this.center().x + dx * 60, this.center().y + dy * 60);
  }
  pan(x: number, y: number) {
    const { w, h } = this.bounds();
    this.center.set({
      x: Math.max(w / 2, Math.min(1000 - w / 2, x)),
      y: Math.max(h / 2, Math.min(710 - h / 2, y)),
    });
  }
  scale(delta: number) {
    this.zoom.set(Math.min(3, Math.max(1, this.zoom() + delta)));
    this.pan(this.center().x, this.center().y);
  }
}
bootstrapApplication(ViaApp).catch((error) => console.error(error));
