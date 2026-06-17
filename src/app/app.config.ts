import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideFirebaseApp(() =>
      initializeApp({
        projectId: 'turnos-sistemas-integra',
        appId: '1:689148016763:web:d19656a5e2c6120a198ade',
        storageBucket: 'turnos-sistemas-integra.firebasestorage.app',
        apiKey: 'AIzaSyAgjmSxghG8QiUxfBThknVhFedRYdzQagk',
        authDomain: 'turnos-sistemas-integra.firebaseapp.com',
        messagingSenderId: '689148016763',
      }),
    ),
    provideFirestore(() => getFirestore()),
  ],
};