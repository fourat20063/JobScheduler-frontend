import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Inject, PLATFORM_ID } from '@angular/core';
import { KeycloakService } from './services/keycloak/keycloak.service';
import { isPlatformBrowser } from '@angular/common';



@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet></router-outlet>',
})
export class AppComponent {
  constructor(
    private keycloakService: KeycloakService, 
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

ngAfterViewInit() {
  if (isPlatformBrowser(this.platformId)) {
    this.keycloakService.init().catch(err => {
      console.error('Keycloak initialization failed', err);
    });
  }

}}
