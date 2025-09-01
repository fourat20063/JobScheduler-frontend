import { TestBed } from '@angular/core/testing';
import { authGuard } from './guard.service';
import { KeycloakService } from '../keycloak/keycloak.service';
import { PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

describe('authGuard', () => {
  let mockKeycloakService: any;
  let mockRouter: any;
  let route: ActivatedRouteSnapshot;
  let state: RouterStateSnapshot;

  beforeEach(() => {
    // Clear sessionStorage before each test
    sessionStorage.clear();

    mockKeycloakService = {
      init: jasmine.createSpy().and.returnValue(Promise.resolve()),
      getKeycloakInstance: jasmine.createSpy(),
      login: jasmine.createSpy().and.returnValue(Promise.resolve()),
    };

    mockRouter = {
      navigateByUrl: jasmine.createSpy(),
    };

    route = {} as ActivatedRouteSnapshot;
    state = { url: '/test' } as RouterStateSnapshot;

    TestBed.configureTestingModule({
      providers: [
        { provide: KeycloakService, useValue: mockKeycloakService },
        { provide: Router, useValue: mockRouter },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });
  });

  // Helper to run guard inside DI context
  function runGuard() {
    return TestBed.runInInjectionContext(() => authGuard(route, state));
  }

  it('should return true if authenticated and no redirect needed', async () => {
    const keycloakMock = {
      authenticated: true,
      isTokenExpired: () => false,
    };
    mockKeycloakService.getKeycloakInstance.and.returnValue(keycloakMock);

    const result = await runGuard();
    expect(result).toBeTrue();
  });

  it('should redirect to login if not authenticated', async () => {
    mockKeycloakService.getKeycloakInstance.and.returnValue({
      authenticated: false,
      isTokenExpired: () => true,
    });

    const result = await runGuard();
    expect(mockKeycloakService.login).toHaveBeenCalled();
    expect(result).toBeFalse();
  });

  it('should redirect to stored redirectUrl', async () => {
    sessionStorage.setItem('redirectUrl', '/dashboard');
    mockKeycloakService.getKeycloakInstance.and.returnValue({
      authenticated: true,
      isTokenExpired: () => false,
    });

    const result = await runGuard();
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/dashboard');
    expect(result).toBeFalse();
  });

  it('should redirect from /login to /dashboard', async () => {
    state.url = '/login';
    mockKeycloakService.getKeycloakInstance.and.returnValue({
      authenticated: true,
      isTokenExpired: () => false,
    });

    const result = await runGuard();
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/dashboard');
    expect(result).toBeFalse();
  });

  it('should handle errors and call login', async () => {
    // Spy on console.error to prevent actual error output in tests
    spyOn(console, 'error');

    // Setup the init method to throw an error
    mockKeycloakService.init.and.throwError('init failed');

    const result = await runGuard();

    // Verify console.error was called with the expected message
    expect(console.error).toHaveBeenCalledWith(
      'Auth guard error:',
      jasmine.any(Error)
    );

    // Verify login was called as part of error handling
    expect(mockKeycloakService.login).toHaveBeenCalled();

    // Verify the guard returns false when an error occurs
    expect(result).toBeFalse();
  });
});
