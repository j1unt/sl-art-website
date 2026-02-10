import { Routes } from '@angular/router';
import { HomeComponent } from './components/home-component/home-component';
import { ArtComponent } from './components/art-component/art-component';
import { AboutComponent } from './components/about-component/about-component';
import { ContactComponent } from './components/contact-component/contact-component';
import { AdminComponent } from './components/admin-component/admin-component';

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
