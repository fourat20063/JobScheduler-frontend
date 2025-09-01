import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

// 🔥 ESSENTIEL POUR SSR
import { provideClientHydration } from '@angular/platform-browser';

// ✅ HttpClient moderne avec fetch
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),

    // ✅ Garde ceci pour SSR
    provideClientHydration(),

    // ✅ Active HttpClient avec fetch
    provideHttpClient(withFetch()), provideAnimationsAsync()
  ]
};