import { Component } from '@angular/core';
import { Image } from '../shared/image/image';

@Component({
  selector: 'home-component',
  imports: [Image],
  templateUrl: './home-component.html',
  styleUrl: './home-component.scss',
})
export class HomeComponent {}
