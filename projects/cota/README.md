# Cota · Vue 3 y Canvas

[Explorar el relieve](https://portfolio-phi-flax-36.vercel.app/proyectos/cota/)

Arrastra el paisaje o ajusta el giro con las flechas del teclado. El selector contiene tres rutas. Pulsa reproducir o recorre el gráfico inferior para mover el punto de la montaña y leer la altitud.

## Del terreno a la pantalla

- `terrain.ts` crea un campo de alturas con ruido de crestas en siete escalas. El sombreado depende del gradiente local de elevación. El motor proyecta columnas desde el primer plano y descarta los píxeles ocultos por el relieve.
- `useTerrain.ts` agrupa los cambios de cámara y tamaño en un fotograma, limita la resolución y reutiliza los búferes. Al desmontar libera el observador y cancela el trabajo pendiente.
- `trails.ts` reparte 241 muestras por distancia recorrida en planta y suaviza las alturas. El perfil y la marca del mapa consultan el mismo índice. La línea se superpone al relieve para que también se lean los tramos ocultos por la montaña.
- El paisaje es procedural. Distancias y desniveles son sintéticos y no sirven para navegación real. No se piden datos de ubicación ni claves de mapas.

Pruebas con Node 24 desde la raíz, `node --experimental-strip-types --test projects/cota/terrain.test.mjs`. El README general explica cómo compilar y servir todas las demos.
