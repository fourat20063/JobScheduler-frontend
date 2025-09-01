import { TestBed } from '@angular/core/testing';
import { KeycloakService } from './keycloak.service';
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import Keycloak from 'keycloak-js';

describe('KeycloakService', () => {
  let service: KeycloakService;
  let mockKeycloakInstance: any;

  beforeEach(() => {
    mockKeycloakInstance = {
      init: jasmine.createSpy().and.returnValue(Promise.resolve(true)),
      login: jasmine.createSpy().and.returnValue(Promise.resolve()),
      logout: jasmine.createSpy().and.returnValue(Promise.resolve()),
      loadUserProfile: jasmine.createSpy().and.returnValue(Promise.resolve({ username: 'testuser' })),
      token: 'test-token',
      isTokenExpired: () => false
    };

   spyOnProperty(KeycloakService.prototype, 'keycloak', 'get').and.returnValue(mockKeycloakInstance);


    TestBed.configureTestingModule({
      providers: [
        KeycloakService,
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });

    service = TestBed.inject(KeycloakService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize and set user profile', async () => {
    await service.init();

    expect(mockKeycloakInstance.init).toHaveBeenCalled();
    expect(mockKeycloakInstance.loadUserProfile).toHaveBeenCalled();
    expect(service.profile).toEqual({
      username: 'testuser',
      token: 'test-token'
    });
  });

  it('should call login()', () => {
    service.login();
    expect(mockKeycloakInstance.login).toHaveBeenCalled();
  });

  it('should call logout() with redirect URI', async () => {
    await service.logout();
    expect(mockKeycloakInstance.logout).toHaveBeenCalledWith({
      redirectUri: window.location.origin + '/login'
    });
  });

  it('should return keycloak instance from getKeycloakInstance()', () => {
    const instance = service.getKeycloakInstance();
    expect(instance).toBe(mockKeycloakInstance);
  });
});
