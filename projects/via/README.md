# Vía · Angular

[Planificar un viaje](https://portfolio-phi-flax-36.vercel.app/proyectos/via/)

Elige **Plaza → Marina**. Con la opción rápida se tarda 14 minutos y con la directa 20. Cierra la línea 3 para ver cómo se recalcula el itinerario. Los tiempos, los nombres y el plano son ficticios.

## Decisiones

- Se comparan pares de estación y línea de llegada. Descartar una segunda llegada a la misma estación podría perder una ruta que ahorra un transbordo.
- La preferencia por menos cambios ordena primero por número de tramos y después por tiempo. El modo rápido invierte esa prioridad. Cada transbordo añade cuatro minutos.
- Si se piden ascensores, el tren puede pasar por una estación sin ellos. No se permite entrar, salir ni cambiar allí.
- Las señales de Angular derivan la ruta y la selección del SVG de las mismas entradas. La lista HTML ofrece el trayecto completo sin necesidad de interactuar con el mapa.
- La cola ordenada favorece la legibilidad para 27 estaciones. Para una red grande se podría sustituir por un montículo y guardar únicamente el predecesor.

Pruebas con Node 24 desde la raíz, `node --experimental-strip-types --test projects/via/network.test.mjs`. El README general explica cómo compilar y servir todas las demos.
