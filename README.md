# Oscar Hinjos · Frontend Developer

[**Ver porfolio**](https://portfolio-phi-flax-36.vercel.app/) · [Trayectoria](https://portfolio-phi-flax-36.vercel.app/#experience) · [Contacto](https://portfolio-phi-flax-36.vercel.app/#contact) · [Pruebas en GitHub](https://github.com/OscarHinjosLopez/Portfolio/actions/workflows/frontend.yml)

Tres aplicaciones independientes con una portada común en Angular y TypeScript. Cada una tiene su propia URL, código fuente, pruebas y una guía de las decisiones técnicas.

<a href="https://portfolio-phi-flax-36.vercel.app/proyectos/via/"><img alt="Vía · Plano de metro interactivo" src="https://portfolio-phi-flax-36.vercel.app/assets/work/via.svg" width="32%"></a>
<a href="https://portfolio-phi-flax-36.vercel.app/proyectos/pliego/"><img alt="Pliego · Taller de carteles" src="https://portfolio-phi-flax-36.vercel.app/assets/work/pliego.svg" width="32%"></a>
<a href="https://portfolio-phi-flax-36.vercel.app/proyectos/cota/"><img alt="Cota · Atlas de montaña" src="https://portfolio-phi-flax-36.vercel.app/assets/work/cota.svg" width="32%"></a>

| Demo | Código | Qué probar |
| --- | --- | --- |
| [**Vía**](https://portfolio-phi-flax-36.vercel.app/proyectos/via/) | [Angular · Signals · SVG](projects/via) | Viaja de Plaza a Marina. Compara 14 minutos con un transbordo frente a 20 sin cambios. Cierra la línea 4 y observa el itinerario. |
| [**Pliego**](https://portfolio-phi-flax-36.vercel.app/proyectos/pliego/) | [React · useReducer · SVG](projects/pliego) | Elige Umbral, arrastra la figura y deshaz el gesto. Exporta el cartel en SVG o en PNG de 2160 × 2880 píxeles. |
| [**Cota**](https://portfolio-phi-flax-36.vercel.app/proyectos/cota/) | [Vue 3 · Composition API · Canvas](projects/cota) | Recorre Cresta Alba, gira el terreno y cambia la luz. La marca sobre la montaña sigue al perfil de altitud. |

Vía y Cota usan redes, tiempos y recorridos ficticios. Pliego compone y exporta en el navegador. Las demos funcionan sin claves de API.

## Ejecutar la versión completa

Con Node.js 24 y npm, desde la raíz del repositorio.

```sh
npm ci
npm run build
npm run preview
```

Abrir [127.0.0.1:4173](http://127.0.0.1:4173). Para trabajar solo en la portada se puede usar `npm start`. En PowerShell con scripts deshabilitados se puede usar `npm.cmd`.

## Arquitectura

- [Portada](src/app/features/home) · Angular genera HTML estático. La [configuración](src/app/core/config) reúne los datos de contacto, el dominio y los metadatos. La [navegación](src/app/layout) sigue la sección visible.
- [Portadas de proyectos](scripts/render-covers.mjs) · El proceso de compilación dibuja las tres imágenes a partir del grafo de Vía, las ecuaciones de Pliego y el relieve de Cota. La página principal solo carga las ilustraciones.
- [Aplicaciones](projects) · Angular CLI compila Vía como segundo proyecto. [Vite](projects/vite.config.mjs) crea las entradas independientes de React y Vue. Las dependencias de estas dos aplicaciones se instalan durante `npm run build` en `projects/`.
- [Enlaces compartidos](projects/share-cards.mjs) · Cada página incluye una imagen social de 1200 × 630 píxeles. La generación utiliza las fuentes y las ilustraciones del proyecto. Las cuatro URL aparecen en el mapa del sitio.
- [Despliegue](vercel.json) · Vercel sirve el directorio `dist/oscar-portfolio/browser`. Las rutas directas a las demos funcionan al recargar la página. Las rutas desconocidas conservan el estado HTTP 404.

## Verificación

```sh
npm run test:projects
npm test -- --watch=false
npm run build
npm run check:prerender
node scripts/check-links.mjs
npm --prefix projects exec -- playwright install chromium
npm run test:browser
```

El [flujo de integración](.github/workflows/frontend.yml) ejecuta las pruebas de dominio y de componentes, compila las cuatro páginas y abre el resultado con Playwright. Las [pruebas de navegador](projects/smoke.mjs) recorren las demos a 320, 360, 768 y 1366 píxeles, analizan la accesibilidad con axe y validan el contenido de los archivos exportados.

La revisión con lector de pantalla sigue siendo manual. Los informes históricos de `reports/` corresponden a versiones anteriores.
