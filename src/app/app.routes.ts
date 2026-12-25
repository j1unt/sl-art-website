import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { HomeComponent } from './components/home-component/home-component';
import { ArtComponent } from './components/art-component/art-component';
import { ArtViewerComponent } from './components/art-viewer-component/art-viewer-component';
import { AboutComponent } from './components/about-component/about-component';
import { ContactComponent } from './components/contact-component/contact-component';
import { AdminComponent } from './components/admin-component/admin-component';
import { ARTWORKS } from './components/shared/artworks';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    title: 'Steve Lunt Fine Art',
  },
  {
    path: 'art',
    component: ArtComponent,
    title: 'Steve Lunt - Portfolio of Works',
    children: [
      {
        path: ':id',
        component: ArtViewerComponent,
        // Send links to unknown works back to the gallery
        canActivate: [
          (route) =>
            ARTWORKS.some((art) => String(art.id) === route.params['id']) ||
            inject(Router).parseUrl('/art'),
        ],
      },
    ],
  },
  {
    path: 'about',
    component: AboutComponent,
    title: 'Steve Lunt - About',
  },
  {
    path: 'contact',
    component: ContactComponent,
    title: 'Steve Lunt - Contact',
  },
  {
    path: 'admin',
    component: AdminComponent,
    title: 'Steve Lunt - Admin Panel',
  },
];
