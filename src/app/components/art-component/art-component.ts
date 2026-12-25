import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ARTWORKS } from '../shared/artworks';
import { Image } from '../shared/image/image';
import { layoutGallery } from './gallery-layout';

const GAP = 12;

@Component({
  selector: 'art-component',
  imports: [Image, RouterLink, RouterOutlet],
  templateUrl: './art-component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './art-component.scss',
})
export class ArtComponent {
  protected readonly artworks = ARTWORKS;
  private gallery = viewChild.required<ElementRef<HTMLElement>>('gallery');
  private galleryWidth = signal(0);

  protected layout = computed(() => {
    const width = this.galleryWidth();
    const targetHeight = Math.min(Math.max(width * 0.3, 220), 380);
    const ratios = this.artworks.map((art) => art.width / art.height);
    return layoutGallery(ratios, width, targetHeight, GAP);
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(([entry]) =>
        this.galleryWidth.set(entry.contentRect.width),
      );
      observer.observe(this.gallery().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
