import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  featherCheck,
  featherChevronLeft,
  featherChevronRight,
  featherCopy,
  featherX,
  featherZoomIn,
  featherZoomOut,
} from '@ng-icons/feather-icons';
import { ARTWORKS } from '../shared/artworks';
import { Image } from '../shared/image/image';

const MIN_SCALE = 1;
const MAX_SCALE = 8;
const ZOOM_STEP = 1.5;
/** How many images to keep ready on either side, so that they can slide in and out of frame */
const SLIDES_PER_SIDE = 2;
/** How far to swipe before moving to another image, in pixels */
const SWIPE_DISTANCE = 50;
const FITTED = { scale: MIN_SCALE, x: 0, y: 0 };

interface Point {
  clientX: number;
  clientY: number;
}

@Component({
  selector: 'art-viewer-component',
  imports: [Image, NgIcon],
  templateUrl: './art-viewer-component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './art-viewer-component.scss',
  viewProviders: [
    provideIcons({
      featherCheck,
      featherChevronLeft,
      featherChevronRight,
      featherCopy,
      featherX,
      featherZoomIn,
      featherZoomOut,
    }),
  ],
  host: {
    '(document:keydown)': 'onKeydown($event)',
    '(window:resize)': 'resetView()',
  },
})
export class ArtViewerComponent {
  /** Id of the artwork being displayed, from the route */
  id = input.required({ transform: numberAttribute });

  private router = inject(Router);
  private dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  private index = computed(() => ARTWORKS.findIndex((art) => art.id === this.id()));
  protected artwork = computed(() => ARTWORKS[this.index()]);
  protected placeInList = computed(() => `${this.index() + 1}/${ARTWORKS.length}`);

  private direction: 1 | -1 = 1;
  /**
   * Like the index, but it keeps counting when wrapping around the list. This way the images always
   * slide in the direction of the arrow that was used, even from the last image to the first.
   */
  private position = linkedSignal<number, number>({
    source: this.index,
    computation: (index, previous) =>
      previous
        ? previous.value +
          this.direction * wrap(this.direction * (index - previous.source), ARTWORKS.length)
        : index,
  });
  /** The current image and its neighbors. The offset is how many frames away from view each one is. */
  protected slides = computed(() =>
    Array.from({ length: SLIDES_PER_SIDE * 2 + 1 }, (_, i) => {
      const offset = i - SLIDES_PER_SIDE;
      const position = this.position() + offset;
      return { position, offset, art: ARTWORKS[wrap(position, ARTWORKS.length)] };
    }),
  );

  // Zoom, position and copy status all start over when the artwork changes
  protected view = linkedSignal({ source: this.id, computation: () => FITTED });
  protected copyStatus = linkedSignal<number, 'idle' | 'copied' | 'failed'>({
    source: this.id,
    computation: () => 'idle',
  });
  protected dragging = signal(false);
  /** How far the images are currently being swiped sideways, in pixels */
  protected swipe = signal(0);
  /** Last known position of each finger (or the mouse) that is held down on the stage */
  private pointers = new Map<number, Point>();
  /** Whether the current gesture has involved two fingers, in which case it's no longer a swipe */
  private pinched = false;

  protected canZoomIn = computed(() => this.view().scale < MAX_SCALE);
  protected canZoomOut = computed(() => this.view().scale > MIN_SCALE);
  protected transform = computed(() => {
    const { scale, x, y } = this.view();
    return `translate(${x}px, ${y}px) scale(${scale})`;
  });

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  /** Closing the dialog (which the browser also does on Escape) triggers onClosed */
  protected close() {
    this.dialog().nativeElement.close();
  }

  protected onClosed() {
    this.router.navigate(['/art'], { replaceUrl: true });
  }

  /** Moves through the artworks in order, wrapping around at either end */
  protected step(direction: 1 | -1) {
    this.direction = direction;
    const next = ARTWORKS[wrap(this.index() + direction, ARTWORKS.length)];
    // Replace the URL so that the back button returns to the gallery
    this.router.navigate(['/art', next.id], { replaceUrl: true });
  }

  protected zoomIn() {
    this.zoomBy(ZOOM_STEP);
  }

  protected zoomOut() {
    this.zoomBy(1 / ZOOM_STEP);
  }

  protected resetView() {
    this.view.set(FITTED);
  }

  protected onWheel(event: WheelEvent) {
    event.preventDefault();
    this.zoomBy(Math.exp(-event.deltaY * 0.002), event);
  }

  protected onDoubleClick(event: MouseEvent) {
    if (this.canZoomOut()) {
      this.resetView();
    } else {
      this.zoomBy(ZOOM_STEP ** 2, event);
    }
  }

  protected onPointerDown(event: PointerEvent) {
    if (event.button !== 0 || this.pointers.size === 2) return;
    // The mouse can only pan, swiping and pinching are for touch
    if (event.pointerType === 'mouse' && !this.canZoomOut()) return;
    this.stage().nativeElement.setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, { clientX: event.clientX, clientY: event.clientY });
    if (this.pointers.size === 2) {
      this.pinched = true;
      this.swipe.set(0);
    }
    this.dragging.set(true);
  }

  protected onPointerMove(event: PointerEvent) {
    if (!this.pointers.has(event.pointerId)) return;
    const before = measure([...this.pointers.values()]);
    this.pointers.set(event.pointerId, { clientX: event.clientX, clientY: event.clientY });
    const after = measure([...this.pointers.values()]);
    const movedX = after.clientX - before.clientX;
    const movedY = after.clientY - before.clientY;

    if (before.distance > 0 && after.distance > 0) {
      this.zoomBy(after.distance / before.distance, before);
    }
    if (this.canZoomOut()) {
      const { scale, x, y } = this.view();
      this.moveTo(scale, x + movedX, y + movedY);
    } else if (!this.pinched) {
      this.swipe.update((swipe) => swipe + movedX);
    }
  }

  protected onPointerUp() {
    const swipe = this.swipe();
    if (Math.abs(swipe) >= SWIPE_DISTANCE) {
      this.step(swipe < 0 ? 1 : -1);
    }
  }

  /** Follows every pointerup, and also happens when the browser interrupts the gesture */
  protected onPointerLost(event: PointerEvent) {
    this.pointers.delete(event.pointerId);
    this.swipe.set(0);
    if (this.pointers.size === 0) {
      this.pinched = false;
      this.dragging.set(false);
    }
  }

  protected onKeydown(event: KeyboardEvent) {
    // Leave browser shortcuts such as Alt+Left and Ctrl+Plus alone
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case 'ArrowLeft':
        return this.step(-1);
      case 'ArrowRight':
        return this.step(1);
      case '+':
      case '=':
        return this.zoomIn();
      case '-':
        return this.zoomOut();
    }
  }

  protected async copy() {
    const { id, source } = this.artwork();
    let status: 'copied' | 'failed' = 'copied';
    try {
      // The image is passed as a promise because Safari only allows copying directly within a click
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': toPng(source) })]);
    } catch {
      status = 'failed';
    }
    if (this.id() === id) {
      this.copyStatus.set(status);
    }
  }

  /** Zooms while keeping the given point (or the center) in place */
  private zoomBy(factor: number, point?: Point) {
    const { scale, x, y } = this.view();
    const newScale = Math.min(Math.max(scale * factor, MIN_SCALE), MAX_SCALE);
    const ratio = newScale / scale;
    const bounds = this.stage().nativeElement.getBoundingClientRect();
    const pointX = point ? point.clientX - bounds.left - bounds.width / 2 : 0;
    const pointY = point ? point.clientY - bounds.top - bounds.height / 2 : 0;
    this.moveTo(newScale, pointX - (pointX - x) * ratio, pointY - (pointY - y) * ratio);
  }

  /** Updates the view, keeping the edges of the image from being dragged past the edges of the stage */
  private moveTo(scale: number, x: number, y: number) {
    const stage = this.stage().nativeElement;
    const img = stage.querySelector<HTMLImageElement>('.current img')!;
    const maxX = Math.max((img.offsetWidth * scale - stage.clientWidth) / 2, 0);
    const maxY = Math.max((img.offsetHeight * scale - stage.clientHeight) / 2, 0);
    this.view.set({
      scale,
      x: Math.min(Math.max(x, -maxX), maxX),
      y: Math.min(Math.max(y, -maxY), maxY),
    });
  }
}

/** The center of one or two points, and the distance between them (0 for a single point) */
function measure(points: Point[]): Point & { distance: number } {
  const first = points[0];
  const last = points[points.length - 1];
  return {
    clientX: (first.clientX + last.clientX) / 2,
    clientY: (first.clientY + last.clientY) / 2,
    distance: Math.hypot(last.clientX - first.clientX, last.clientY - first.clientY),
  };
}

/** Remainder that stays positive for negative values, e.g. -1 becomes the last index */
function wrap(value: number, length: number): number {
  return ((value % length) + length) % length;
}

/** Browsers only support copying images as PNG, so other formats need to be converted */
async function toPng(source: string): Promise<Blob> {
  const img = document.createElement('img');
  img.src = source;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  canvas.getContext('2d')!.drawImage(img, 0, 0);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Conversion failed')))),
  );
}
