import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, Router, NavigationEnd } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { featherChevronDown } from '@ng-icons/feather-icons';
import { filter, map } from 'rxjs';

@Component({
  selector: 'header-component',
  imports: [NgIcon, RouterLink],
  templateUrl: './header-component.html',
  styleUrl: './header-component.scss',
  viewProviders: [provideIcons({ featherChevronDown })],
})
export class HeaderComponent {
  private router = inject(Router);
  /** Only matters on small screens, larger ones always show the navigation */
  protected menuOpen = signal(false);
  protected selectedPage = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url),
    ),
  );
}
