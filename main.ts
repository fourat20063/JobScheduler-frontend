import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { Chart, registerables } from 'chart.js';
import { provideRouter } from '@angular/router';
import { routes } from './app/app.routes';  
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { APP_INITIALIZER, importProvidersFrom } from '@angular/core';
import { KeycloakService } from './app/services/keycloak/keycloak.service';



Chart.register(...registerables);

function initializeApp(keycloakService: KeycloakService): () => Promise<void> {
  return () => keycloakService.init();
}

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeApp,
      deps: [KeycloakService],
      multi: true
    },
    
    
  ]
});