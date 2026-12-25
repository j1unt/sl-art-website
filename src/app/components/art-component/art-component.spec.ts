import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ARTWORKS } from '../shared/artworks';
import { ArtComponent } from './art-component';

describe('ArtComponent', () => {
  let component: ArtComponent;
  let fixture: ComponentFixture<ArtComponent>;

  beforeEach(async () => {
    // Not implemented by jsdom
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private callback: (entries: unknown[]) => void) {}
        observe() {
          this.callback([{ contentRect: { width: 1200 } }]);
        }
        disconnect() {}
      },
    );

    await TestBed.configureTestingModule({
      imports: [ArtComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ArtComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display every artwork in order', () => {
    const images = (fixture.nativeElement as HTMLElement).querySelectorAll('.tile img');
    expect([...images].map((img) => img.getAttribute('src'))).toEqual(
      ARTWORKS.map((art) => art.source),
    );
  });
});
