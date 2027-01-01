import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SectionHeadingComponent } from '../../../../shared/components/section-heading/section-heading.component';

interface BuildPrinciple {
  readonly index: string;
  readonly label: string;
  readonly title: string;
  readonly description: string;
  readonly source: string;
  readonly action: string;
}

@Component({
  selector: 'app-how-i-build',
  standalone: true,
  imports: [SectionHeadingComponent],
  templateUrl: './how-i-build.component.html',
  styleUrl: './how-i-build.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HowIBuildComponent {
  readonly code = 'https://github.com/OscarHinjosLopez/Portfolio/blob/main/projects/';
  readonly principles: readonly BuildPrinciple[] = [
    {
      index: '01',
      label: 'VÍA · ANGULAR',
      title: 'Arquitectura',
      description:
        'El plano y el itinerario leen el mismo resultado. Separé el cálculo de rutas en TypeScript para probar cierres de línea sin montar la interfaz.',
      source: 'via/network.ts',
      action: 'Ver el algoritmo',
    },
    {
      index: '02',
      label: 'COTA · VUE 3',
      title: 'Rendimiento',
      description:
        'Mover el cursor del perfil cambia la posición del marcador. Solo vuelvo a pintar el relieve cuando cambia la cámara, la luz o el tamaño del lienzo.',
      source: 'cota/useTerrain.ts',
      action: 'Ver el renderizado',
    },
    {
      index: '03',
      label: 'PLIEGO · REACT',
      title: 'Calidad',
      description:
        'Un arrastre puede emitir decenas de eventos. Las pruebas comprueban que basta con pulsar Deshacer una vez para recuperar el cartel anterior.',
      source: 'pliego/art.test.mjs',
      action: 'Ver las pruebas',
    },
    {
      index: '04',
      label: 'VÍA · HTML Y SVG',
      title: 'Accesibilidad',
      description:
        'Se puede elegir origen y destino con el teclado y leer cada tramo en una lista. El recorrido sigue siendo comprensible sin distinguir los colores del plano.',
      source: 'via/app.html',
      action: 'Ver la interfaz',
    },
  ];
}
