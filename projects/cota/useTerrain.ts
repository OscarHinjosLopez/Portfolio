import { onMounted, onUnmounted, ref, shallowRef, type Ref, watch } from 'vue';
import { makeTerrain, paint, type Terrain, type View } from './terrain';

export function useTerrain(
  canvas: Ref<HTMLCanvasElement | null>,
  yaw: Ref<number>,
  dusk: Ref<boolean>,
) {
  const ready = ref(false);
  const failed = ref(false);
  const view = shallowRef<View>({ width: 980, height: 500, yaw: 0, dusk: true });
  let grid: Terrain | undefined;
  let observer: ResizeObserver | undefined;
  let frame = 0;
  let image: ImageData | undefined;
  function render() {
    frame = 0;
    const el = canvas.value;
    if (!el || !el.clientWidth || !el.clientHeight) return;
    try {
      const ctx = el.getContext('2d', { alpha: false });
      if (!ctx) throw new Error('Canvas no disponible');
      grid ??= makeTerrain();
      // Limit the number of samples even on high-density displays.
      const ratio = Math.min(
        1.7,
        window.devicePixelRatio || 1,
        1600 / el.clientWidth,
        850 / el.clientHeight,
      );
      const width = Math.round(el.clientWidth * ratio),
        height = Math.round(el.clientHeight * ratio);
      if (!image || image.width !== width || image.height !== height) {
        el.width = width;
        el.height = height;
        image = ctx.createImageData(width, height);
      }
      const next = { width, height, yaw: (yaw.value * Math.PI) / 180, dusk: dusk.value };
      paint(image.data, grid, next);
      ctx.putImageData(image, 0, 0);
      view.value = next;
      ready.value = true;
      failed.value = false;
    } catch {
      failed.value = true;
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  onMounted(() => {
    observer = new ResizeObserver(schedule);
    if (canvas.value) observer.observe(canvas.value);
    schedule();
  });
  watch([yaw, dusk], schedule);
  onUnmounted(() => {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    grid = undefined;
    image = undefined;
  });
  return { view, ready, failed };
}
