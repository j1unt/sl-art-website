import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'header-component',
  imports: [RouterLink],
  templateUrl: './header-component.html',
  styleUrl: './header-component.scss',
})
export class HeaderComponent {
  protected selectedPage = signal<string>('');

  protected updateSelectedPage(route: string) {
    this.selectedPage.set(route);
  }
}
