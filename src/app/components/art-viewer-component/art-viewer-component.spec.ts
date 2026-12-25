import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { ARTWORKS } from '../shared/artworks';
import { ArtViewerComponent } from './art-viewer-component';

describe('ArtViewerComponent', () => {
  let fixture: ComponentFixture<ArtViewerComponent>;
  let element: HTMLElement;
  let navigate: ReturnType<typeof vi.spyOn>;

  const button = (label: string) =>
    element.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;

  beforeEach(async () => {
    // Not implemented by jsdom
    HTMLDialogElement.prototype.showModal = vi.fn();

    await TestBed.configureTestingModule({
      imports: [ArtViewerComponent],
    }).compileComponents();

    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(ArtViewerComponent);
    fixture.componentRef.setInput('id', ARTWORKS[0].id);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('should display the image and its details', () => {
    const { source, name, type, size, availability } = ARTWORKS[0];
    expect(element.querySelector('.current img')?.getAttribute('src')).toBe(source);
    const details = element.querySelector('.details')?.textContent;
    for (const detail of [name, type, size, availability]) {
      expect(details).toContain(detail);
    }
  });

  it('should step through images in order and wrap around', () => {
    button('Next image').click();
    expect(navigate).toHaveBeenLastCalledWith(['/art', ARTWORKS[1].id], { replaceUrl: true });
    button('Previous image').click();
    expect(navigate).toHaveBeenLastCalledWith(['/art', ARTWORKS.at(-1)!.id], { replaceUrl: true });
  });

  it('should show the place in the list', async () => {
    const place = () => element.querySelector('.place-in-list')?.textContent;
    expect(place()).toBe(`1/${ARTWORKS.length}`);
    fixture.componentRef.setInput('id', ARTWORKS[1].id);
    await fixture.whenStable();
    expect(place()).toBe(`2/${ARTWORKS.length}`);
  });

  it('should slide in the direction of the arrow when wrapping around', async () => {
    const slideOf = (source: string) =>
      [...element.querySelectorAll<HTMLElement>('.slide')].find(
        (slide) => slide.querySelector('img')?.getAttribute('src') === source,
      )!;
    const first = slideOf(ARTWORKS[0].source);
    const last = slideOf(ARTWORKS.at(-1)!.source);
    expect(last.style.transform).toBe('translateX(-100%)');

    button('Previous image').click();
    fixture.componentRef.setInput('id', ARTWORKS.at(-1)!.id);
    await fixture.whenStable();
    expect(last.style.transform).toBe('translateX(0%)');
    expect(last.isConnected).toBe(true);
    expect(first.style.transform).toBe('translateX(100%)');
    expect(first.isConnected).toBe(true);
  });

  it('should zoom, and reset the zoom when the image changes', async () => {
    expect(button('Zoom out').disabled).toBe(true);
    button('Zoom in').click();
    await fixture.whenStable();
    expect(button('Zoom out').disabled).toBe(false);

    fixture.componentRef.setInput('id', ARTWORKS[1].id);
    await fixture.whenStable();
    expect(button('Zoom out').disabled).toBe(true);
  });

  describe('touch', () => {
    const touch = (type: string, clientX: number, pointerId = 1) =>
      element
        .querySelector('.stage')!
        .dispatchEvent(
          new PointerEvent(type, { pointerType: 'touch', pointerId, clientX, clientY: 100 }),
        );
    const lift = (clientX: number, pointerId = 1) => {
      touch('pointerup', clientX, pointerId);
      touch('lostpointercapture', clientX, pointerId);
    };

    beforeEach(() => {
      // Not implemented by jsdom
      HTMLElement.prototype.setPointerCapture = vi.fn();
    });

    it.each([
      ['next', 200, 100, () => ARTWORKS[1].id],
      ['previous', 100, 200, () => ARTWORKS.at(-1)!.id],
    ])('should swipe to the %s image', (_, from, to, id) => {
      touch('pointerdown', from);
      touch('pointermove', to);
      lift(to);
      expect(navigate).toHaveBeenLastCalledWith(['/art', id()], { replaceUrl: true });
    });

    it('should stay on the image after a short or interrupted swipe', () => {
      touch('pointerdown', 200);
      touch('pointermove', 180);
      lift(180);
      touch('pointerdown', 200);
      touch('pointermove', 50);
      touch('lostpointercapture', 50);
      expect(navigate).not.toHaveBeenCalled();
    });

    it('should zoom when pinching, without swiping', async () => {
      touch('pointerdown', 100, 1);
      touch('pointerdown', 200, 2);
      touch('pointermove', 300, 2);
      await fixture.whenStable();
      expect(element.querySelector<HTMLElement>('.current image')!.style.transform).toContain(
        'scale(2)',
      );
      touch('pointermove', 110, 2);
      lift(110, 2);
      touch('pointermove', 300, 1);
      lift(300, 1);
      expect(navigate).not.toHaveBeenCalled();
    });
  });
});
