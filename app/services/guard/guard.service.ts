import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { KeycloakService } from '../keycloak/keycloak.service';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

export const authGuard: CanActivateFn = async (route, state) => {
  const keycloakService = inject(KeycloakService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) return true;

  try {
    await keycloakService.init();
    const keycloak = keycloakService.getKeycloakInstance();

    if (!keycloak.authenticated || keycloak.isTokenExpired()) {
      sessionStorage.setItem('redirectUrl', state.url);
      await keycloak.login();
      return false;
    }

    const redirectUrl = sessionStorage.getItem('redirectUrl');
    if (redirectUrl) {
      sessionStorage.removeItem('redirectUrl');
      router.navigateByUrl(redirectUrl);
      return false;
    }

    if (state.url === '/login') {
      router.navigateByUrl('/dashboard');
      return false;
    }

    return true;
  } catch (error) {
    console.error('Auth guard error:', error);
    await keycloakService.login();
    return false;
  }
};
