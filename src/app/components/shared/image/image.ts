import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'image',
  imports: [],
  templateUrl: './image.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './image.scss',
  host: { '[class.fill]': "type() === 'fill'" },
})
export class Image {
  source = input.required<string>();
  maxWidth = input<string>('100%');
  maxHeight = input<string>('100%');
  /** 'normal' keeps the image within its container, 'fill' stretches it to the container's size */
  type = input<string>('normal');
  alt = input<string>('');
  loading = input<'eager' | 'lazy'>('eager');
}
