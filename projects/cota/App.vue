<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { project } from './terrain';
import { altitude, km, samples, trails } from './trails';
import { useTerrain } from './useTerrain';

const canvas = ref<HTMLCanvasElement | null>(null);
const yaw = ref(0);
const dusk = ref(true);
const selected = ref(0);
const cursor = ref(95);
const playing = ref(false);
const { view, ready, failed } = useTerrain(canvas, yaw, dusk);
const route = computed(() => trails[selected.value]);
const point = computed(() => route.value.points[cursor.value]);
const coordinates = computed(() => route.value.points.map((p) => project(p, view.value)));
const marker = computed(() => coordinates.value[cursor.value]);
const vertices = computed(() =>
  coordinates.value.map((p) => p.x.toFixed(1) + ',' + p.y.toFixed(1)),
);
const path = computed(() => vertices.value.join(' '));
const walked = computed(() => vertices.value.slice(0, cursor.value + 1).join(' '));
const profile = computed(() =>
  route.value.points
    .map((p, i) => ((i * 1000) / samples).toFixed(2) + ',' + (100 - p.h * 90).toFixed(2))
    .join(' '),
);
const ratio = computed(() => cursor.value / samples);
const description = computed(
  () => km(point.value.at) + ' · ' + altitude(point.value.h) + ' metros de altura',
);
let frame = 0;
function pause() {
  cancelAnimationFrame(frame);
  playing.value = false;
}
function toggle() {
  if (playing.value) {
    pause();
    return;
  }
  if (cursor.value === samples) cursor.value = 0;
  const start = performance.now() - cursor.value * 85;
  playing.value = true;
  const tick = (time: number) => {
    cursor.value = Math.max(0, Math.min(samples, Math.floor((time - start) / 85)));
    if (cursor.value === samples) pause();
    else frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}
function choose(index: number) {
  pause();
  selected.value = index;
  cursor.value = 0;
  yaw.value = 0;
}
onUnmounted(pause);

let drag: { id: number; x: number; yaw: number } | null = null;
function begin(e: PointerEvent) {
  if (!e.isPrimary || e.button !== 0) return;
  drag = { id: e.pointerId, x: e.clientX, yaw: yaw.value };
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
}
function move(e: PointerEvent) {
  if (!drag || drag.id !== e.pointerId) return;
  const delta = (e.clientX - drag.x) / (e.currentTarget as HTMLElement).clientWidth;
  yaw.value = Math.round(Math.max(-28, Math.min(28, drag.yaw + delta * 80)));
}
function endDrag() {
  drag = null;
}
</script>

<template>
  <header>
    <h1>
      <svg width="35" height="30" viewBox="0 0 35 30" aria-hidden="true">
        <path
          d="M1 27 15 3l14 24H1Zm15 0 10-17 8 17"
          stroke="currentColor"
          stroke-width="2.6"
          fill="none"
        /></svg
      >Cota
    </h1>
    <span class="mono">Atlas de montaña · Simulación</span>
    <a href="/#work">← Porfolio</a>
  </header>
  <main>
    <section
      class="scene"
      aria-label="Paisaje interactivo"
      @pointerdown="begin"
      @pointermove="move"
      @lostpointercapture="endDrag"
      @pointercancel="endDrag"
    >
      <canvas ref="canvas" aria-hidden="true"></canvas>
      <svg
        v-if="ready"
        class="track"
        :viewBox="'0 0 ' + view.width + ' ' + view.height"
        aria-hidden="true"
      >
        <polyline :points="path" stroke="#132322" opacity=".8" stroke-width="6" />
        <polyline :points="path" stroke="#f6ffef" stroke-width="3" stroke-dasharray="4 5" />
        <polyline :points="walked" stroke="#d7ff59" stroke-width="4" />
        <circle
          v-for="i in [0, samples]"
          :key="i"
          :cx="coordinates[i].x"
          :cy="coordinates[i].y"
          :r="view.width < 800 ? 8 : 10"
          fill="#121d1d"
          stroke="#fff"
          stroke-width="3"
        />
        <g :transform="'translate(' + marker.x + ' ' + marker.y + ')'">
          <circle r="23" fill="#d7ff59" opacity=".32" />
          <circle r="11" fill="#d7ff59" stroke="#101c1b" stroke-width="4" />
        </g>
      </svg>
      <p v-if="failed" role="status">No se pudo dibujar la montaña. El perfil sigue disponible.</p>
      <p v-else-if="!ready" role="status">Generando el relieve…</p>
      <div class="readout mono" v-else>
        <span>{{ km(point.at) }}</span
        ><span>{{ altitude(point.h) }} m</span>
      </div>
    </section>
    <div class="controls">
      <label class="rotate"
        >Giro
        <input aria-label="Girar paisaje" type="range" min="-28" max="28" v-model.number="yaw" />
        <output>{{ yaw }}°</output>
      </label>
      <button @click="yaw = 0">Centrar</button>
      <div class="light" role="group" aria-label="Luz">
        <button :aria-pressed="!dusk" @click="dusk = false">Día</button>
        <button :aria-pressed="dusk" @click="dusk = true">Ocaso</button>
      </div>
    </div>
    <div class="dashboard">
      <section class="data">
        <label for="trail" class="mono">Recorrido {{ selected + 1 }} / 3</label>
        <select
          id="trail"
          :value="selected"
          @change="choose(Number(($event.target as HTMLSelectElement).value))"
        >
          <option v-for="(trail, i) in trails" :value="i" :key="trail.name">
            {{ trail.name }}
          </option>
        </select>
        <dl>
          <div>
            <dt>Distancia</dt>
            <dd>{{ km(route.length) }}</dd>
          </div>
          <div>
            <dt>Desnivel</dt>
            <dd>+{{ route.gain }} m</dd>
          </div>
          <div>
            <dt>Máxima</dt>
            <dd>{{ route.peak }} m</dd>
          </div>
        </dl>
      </section>
      <section class="graph" aria-label="Perfil de altitud">
        <div class="playback">
          <button
            @click="toggle"
            :aria-label="playing ? 'Pausar recorrido' : 'Reproducir recorrido'"
          >
            <svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path :d="playing ? 'M3 2h5v16H3z M12 2h5v16h-5z' : 'M4 1 19 10 4 19Z'" />
            </svg>
          </button>
          <h2>Perfil de altitud</h2>
          <span>{{ altitude(point.h) }} m</span>
        </div>
        <div class="plot">
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="tint" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stop-color="#d7ff59" stop-opacity=".48" />
                <stop offset="1" stop-color="#d7ff59" stop-opacity=".04" />
              </linearGradient>
            </defs>
            <polygon :points="'0,100 ' + profile + ' 1000,100'" fill="url(#tint)" />
            <polyline
              :points="profile"
              stroke="#d7ff59"
              stroke-width="2"
              fill="none"
              vector-effect="non-scaling-stroke"
            />
            <path
              :d="'M' + ratio * 1000 + ' 0v100'"
              stroke="white"
              stroke-width="2"
              vector-effect="non-scaling-stroke"
            />
          </svg>
          <input
            type="range"
            min="0"
            :max="samples"
            step="1"
            v-model.number="cursor"
            aria-label="Posición en la ruta"
            :aria-valuetext="description"
            @input="pause"
          />
        </div>
        <div class="ticks mono">
          <span>0 km</span><span>{{ km(point.at) }}</span
          ><span>{{ km(route.length) }}</span>
        </div>
      </section>
    </div>
  </main>
  <footer>
    <span>Terreno y rutas ficticios. Sin uso para navegación.</span>
    <a href="https://github.com/OscarHinjosLopez/Portfolio/tree/main/projects/cota"
      >Código en GitHub ↗</a
    >
  </footer>
</template>
