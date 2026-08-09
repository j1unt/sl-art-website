import { Component, input } from '@angular/core';

@Component({
  selector: 'image',
  imports: [],
  templateUrl: './image.html',
  styleUrl: './image.scss',
})
export class Image {
  source = input.required<string>();
  maxWidth = input<string>('100%');
  maxHeight = input<string>('100%');
  type = input<string>('normal');
}
