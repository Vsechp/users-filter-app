import { ApplicationConfig } from '@angular/core';
import { provideRouter, Routes } from '@angular/router';
import { UsersComponent } from './features/users/users';
import {provideAnimations} from '@angular/platform-browser/animations';

const routes: Routes = [
  { path: '', component: UsersComponent },
];

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideAnimations(),
  ],
};
