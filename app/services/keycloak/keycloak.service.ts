import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import Keycloak, { KeycloakInstance } from 'keycloak-js';
import { UserProfile } from './user-profile'; // Assuming you have a UserProfile model defined

@Injectable({
  providedIn: 'root'
})
export class KeycloakService {
  private _keycloak: KeycloakInstance | null = null;
  private _profile: UserProfile | null = null;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  get keycloak(): KeycloakInstance {
    if (!isPlatformBrowser(this.platformId)) {
      throw new Error('Keycloak is only available in the browser.');
    }

    if (!this._keycloak) {
      this._keycloak = new Keycloak({
        url: 'http://localhost:9090',
        realm: 'job-scheduler',
        clientId: 'jobscheduler'
      });
    }

    return this._keycloak;
  }

  get profile(): UserProfile | null {
    return this._profile;
  }

  async init() {
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      const authenticated = await this.keycloak.init({
        onLoad: 'login-required',
        flow: 'standard',
        pkceMethod: 'S256'
      });

      if (authenticated) {
        const profile = await this.keycloak.loadUserProfile();
        this._profile = {
          ...profile,
          token: this.keycloak.token || ''
        };

        // ✅ Nettoyage de l'URL après authentification
        const cleanUrl = window.location.origin + '/dashboard';
        if (window.location.href !== cleanUrl) {
          window.history.replaceState({}, document.title, cleanUrl);
        }
      }
    } catch (error) {
      console.error('Keycloak initialization failed', error);
    }
  }

  login() {
    return this.keycloak.login();
  }

  async logout(): Promise<void> {
    await this.keycloak.logout({
      redirectUri: window.location.origin + '/login'
    });
  }

  getKeycloakInstance(): KeycloakInstance {
    return this.keycloak;
  }
}