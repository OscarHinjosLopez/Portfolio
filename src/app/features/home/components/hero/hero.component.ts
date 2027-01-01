import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PROFILE } from '../../../../core/config/profile.config';

export const CV_URL = PROFILE.cv;

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {
  readonly profile = PROFILE;
  readonly cvUrl = CV_URL;
  readonly treatments = ['Tinta', 'Trama', 'Original'] as const;
  readonly mode = signal(0);
  readonly petals = Array.from({ length: 16 }, (_, index) => 'rotate(' + index * 22.5 + ' 80 80)');
}
