# Pliego · React y TypeScript

[Abrir el taller](https://portfolio-phi-flax-36.vercel.app/proyectos/pliego/)

Elige Órbita, Umbral o Pulso, arrastra el dibujo y compón el texto. El botón Variación conserva el contenido. Puedes deshacer con Ctrl/Cmd + Z y rehacer añadiendo Mayús. Cada gesto se guarda como una sola operación.

## Diseño e implementación

- `art.ts` contiene las curvas paramétricas y el historial inmutable de 50 pasos. Las variaciones se calculan antes de llegar al reductor para que siga siendo puro.
- `Poster.tsx` comparte el generador de formas entre las miniaturas y el cartel. El tamaño lógico es 720 × 960 y se adapta al espacio disponible.
- `export.ts` serializa el SVG visible y genera el PNG a triple resolución con Canvas. Los textos se insertan como nodos de React. El SVG conserva el texto editable, por lo que su tipografía puede variar según la aplicación que lo abra.
- La composición vive en memoria hasta que se recarga la página. El navegador genera el archivo cuando se pulsa el botón de exportación.

Pruebas con Node 24 desde la raíz, `node --experimental-strip-types --test projects/pliego/art.test.mjs`. El README general explica cómo compilar y servir todas las demos.
