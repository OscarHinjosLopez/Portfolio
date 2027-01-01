import { ChangeDetectionStrategy, Component } from '@angular/core';

export const PROJECTS = [
  {
    slug: 'via',
    title: 'Vía',
    framework: 'Angular',
    category: 'Movilidad',
    intro: 'Calcula un trayecto de metro, cierra una línea y descubre qué transbordos te ahorras.',
    question: '¿Cómo se elige la mejor ruta?',
    note: 'El planificador compara viajes por tiempo o por número de cambios. Las señales de Angular sincronizan el plano SVG con el itinerario y los filtros de accesibilidad.',
  },
  {
    slug: 'pliego',
    title: 'Pliego',
    framework: 'React',
    category: 'Diseño generativo',
    intro: 'Crea un cartel, mueve la composición y llévatelo en SVG o PNG.',
    question: '¿Cómo se deshace un gesto?',
    note: 'Un reductor de React registra cada arrastre como una sola operación. La vista previa y la exportación comparten la misma geometría vectorial.',
  },
  {
    slug: 'cota',
    title: 'Cota',
    framework: 'Vue 3',
    category: 'Visualización 3D',
    intro: 'Gira un paisaje alpino y recorre el perfil de altitud de tres rutas virtuales.',
    question: '¿Cómo se dibuja la montaña?',
    note: 'Un campo de alturas genera el terreno en Canvas. Vue sincroniza el cursor con la altitud y el trazado sin volver a calcular la montaña en cada paso.',
  },
] as const;

@Component({
  selector: 'app-selected-work',
  standalone: true,
  templateUrl: './selected-work.component.html',
  styleUrl: './selected-work.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectedWorkComponent {
  readonly projects = PROJECTS;
  readonly source = 'https://github.com/OscarHinjosLopez/Portfolio/tree/main/projects/';
}
