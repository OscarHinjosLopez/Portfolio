/** Serialize the same SVG used in the editor. No server, third-party fonts or uploads. */
export async function exportPoster(svg: SVGSVGElement, format: 'png' | 'svg') {
  const text = new XMLSerializer().serializeToString(svg);
  const vector = new Blob([text], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(vector);
  let file = url;
  try {
    if (format === 'png') {
      const img = new Image();
      img.src = url;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 2160;
      canvas.height = 2880;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas no disponible');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Conversión fallida');
      file = URL.createObjectURL(blob);
    }
    const link = document.createElement('a');
    link.download = 'pliego.' + format;
    link.href = file;
    link.click();
  } finally {
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
      if (file !== url) URL.revokeObjectURL(file);
    }, 5000);
  }
}
