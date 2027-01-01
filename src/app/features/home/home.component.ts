import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HeroComponent } from './components/hero/hero.component';
import { TechStackComponent } from './components/tech-stack/tech-stack.component';

import { SelectedWorkComponent } from './components/selected-work/selected-work.component';
import { ExperienceSectionComponent } from './components/experience-section/experience-section.component';
import { HowIBuildComponent } from './components/how-i-build/how-i-build.component';
import { AboutComponent } from './components/about/about.component';
import { ContactComponent } from './components/contact/contact.component';
import { ScrollSpyDirective } from '../../shared/directives/scroll-spy.directive';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HeroComponent,
    TechStackComponent,
    SelectedWorkComponent,
    ExperienceSectionComponent,
    HowIBuildComponent,
    AboutComponent,
    ContactComponent,
    ScrollSpyDirective,
    RevealOnScrollDirective,
  ],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  readonly sections = ['work', 'experience', 'skills', 'about', 'contact'];
}
