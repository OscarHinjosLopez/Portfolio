import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HeroComponent, CV_URL } from './hero.component';

describe('HeroComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HeroComponent], providers: [provideRouter([])] });
  });

  it('names the developer and offers projects, contact, and the original CV', async () => {
    const fixture = TestBed.createComponent(HeroComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('h1')).toHaveLength(1);
    expect(element.querySelector('h1')?.textContent).toMatch(/Oscar\s+Hinjos.*Frontend Developer/s);
    expect(element.textContent).toContain('Disponible · Madrid');
    expect(element.querySelector('a[href="/#work"]')?.textContent).toContain('Ver proyectos');
    expect(element.querySelector('a[href="/#contact"]')?.textContent).toContain('Hablemos');
    const link = element.querySelector<HTMLAnchorElement>('a[download]');
    expect(link?.getAttribute('href')).toBe(CV_URL);
    expect(link?.download).toBe('CV_Oscar_Hinjos.pdf');
  });

  it('switches portrait treatment without replacing the image', async () => {
    const fixture = TestBed.createComponent(HeroComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const image = element.querySelector('img');
    expect(image?.alt).toBe('Oscar Hinjos López');
    element.querySelectorAll('button')[2].click();
    await fixture.whenStable();
    expect(element.querySelectorAll('[aria-pressed=true]')).toHaveLength(1);
    expect(element.querySelector('[aria-pressed=true]')?.textContent?.trim()).toBe('Original');
    expect(element.querySelector('img')).toBe(image);
  });
});
