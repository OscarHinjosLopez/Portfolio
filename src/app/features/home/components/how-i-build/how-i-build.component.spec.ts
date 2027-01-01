import { TestBed } from '@angular/core/testing';
import { HowIBuildComponent } from './how-i-build.component';

describe('HowIBuildComponent', () => {
  it('renders four principles grounded in frontend experience', async () => {
    TestBed.configureTestingModule({ imports: [HowIBuildComponent] });
    const fixture = TestBed.createComponent(HowIBuildComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(
      [...element.querySelectorAll('ol > li h3')].map((heading) => heading.textContent?.trim()),
    ).toEqual(['Arquitectura', 'Rendimiento', 'Calidad', 'Accesibilidad']);
    expect(element.querySelectorAll('ol > li').length).toBe(4);
    const links = [...element.querySelectorAll<HTMLAnchorElement>('ol > li a')];
    expect(links).toHaveLength(4);
    expect(links.map((a) => a.href.split('/projects/')[1])).toEqual([
      'via/network.ts', 'cota/useTerrain.ts', 'pliego/art.test.mjs', 'via/app.html',
    ]);
    expect(element.textContent).toContain('Deshacer');
    expect(element.textContent).toContain('teclado');
  });
});
