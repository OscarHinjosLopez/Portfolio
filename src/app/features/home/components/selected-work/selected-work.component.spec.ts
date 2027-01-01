import { TestBed } from '@angular/core/testing';
import { SelectedWorkComponent } from './selected-work.component';

describe('SelectedWorkComponent', () => {
  it('links each project to its demo, code and implementation notes', async () => {
    TestBed.configureTestingModule({ imports: [SelectedWorkComponent] });
    const fixture = TestBed.createComponent(SelectedWorkComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const cards = root.querySelectorAll('#work article');
    expect(cards).toHaveLength(3);
    for (const [i, slug] of ['via', 'pliego', 'cota'].entries()) {
      const card = cards[i];
      expect(card.querySelector('a.open')?.getAttribute('href')).toBe('/proyectos/' + slug + '/');
      expect(card.querySelector('a.repo')?.getAttribute('href')).toBe(
        'https://github.com/OscarHinjosLopez/Portfolio/tree/main/projects/' + slug,
      );
      expect(card.querySelector('img')?.getAttribute('src')).toBe('/assets/work/' + slug + '.svg');
      expect(card.querySelector('details summary')).toBeTruthy();
      expect(card.textContent).toContain(['Angular', 'React', 'Vue 3'][i]);
    }
  });
});
