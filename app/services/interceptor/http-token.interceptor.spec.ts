import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';
import {
  HttpClient,
  HTTP_INTERCEPTORS,
  HttpRequest
} from '@angular/common/http';
import { HttpTokenInterceptor } from './http-token.interceptor';
import { KeycloakService } from '../keycloak/keycloak.service';
import { fakeAsync, tick } from '@angular/core/testing';

describe('HttpTokenInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let mockKeycloakService: any;

  beforeEach(() => {
    mockKeycloakService = {
      keycloak: {
        token: 'fake-token',
        isTokenExpired: jasmine.createSpy().and.returnValue(false),
        updateToken: jasmine.createSpy().and.returnValue(Promise.resolve(true)),
      },
      login: jasmine.createSpy()
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: KeycloakService, useValue: mockKeycloakService },
        {
          provide: HTTP_INTERCEPTORS,
          useClass: HttpTokenInterceptor,
          multi: true
        }
      ]
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should add Authorization header if token is present and valid', () => {
    http.get('/test').subscribe();

    const req = httpMock.expectOne('/test');
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-token');
    req.flush({});
  });

  it('should skip adding Authorization header if token is missing', () => {
    mockKeycloakService.keycloak.token = null;

    http.get('/test').subscribe();

    const req = httpMock.expectOne('/test');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('should skip Authorization if token is expired', () => {
    mockKeycloakService.keycloak.isTokenExpired.and.returnValue(true);

    http.get('/test').subscribe();

    const req = httpMock.expectOne('/test');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('should try to refresh token on 401 error', fakeAsync(() => {
  mockKeycloakService.keycloak.updateToken.and.returnValue(Promise.resolve(true));
  mockKeycloakService.keycloak.token = 'refreshed-token';

  http.get('/secure-endpoint').subscribe({
    next: () => {},
    error: () => {}
  });

  // First request triggers 401 Unauthorized
  const req1 = httpMock.expectOne('/secure-endpoint');
  req1.flush({}, { status: 401, statusText: 'Unauthorized' });

  // Advance time to let retry happen
  tick();

  // Expect retry request with refreshed token
  const req2 = httpMock.expectOne('/secure-endpoint');
  expect(req2.request.headers.get('Authorization')).toBe('Bearer refreshed-token');
  req2.flush({});  // flush the successful retry response

  // Finally verify no open requests remain
  httpMock.verify();
}));

  it('should call login if token refresh fails', async () => {
    mockKeycloakService.keycloak.updateToken.and.returnValue(Promise.reject('refresh failed'));

    http.get('/secure-endpoint').subscribe({
      next: () => {},
      error: () => {}
    });

    const req = httpMock.expectOne('/secure-endpoint');
    req.flush({}, { status: 401, statusText: 'Unauthorized' });

    setTimeout(() => {
      expect(mockKeycloakService.login).toHaveBeenCalled();
    }, 0);
  });
});
