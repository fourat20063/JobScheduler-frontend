import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';
import { HistoryService } from './history.service';
import { KeycloakService } from './keycloak/keycloak.service';
import { PLATFORM_ID } from '@angular/core';

describe('HistoryService', () => {
  let service: HistoryService;
  let httpMock: HttpTestingController;
  let mockKeycloakService: any;
  const fakeToken = 'fake-token';

  beforeEach(() => {
    mockKeycloakService = {
      keycloak: { token: fakeToken }
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        HistoryService,
        { provide: KeycloakService, useValue: mockKeycloakService },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });

    service = TestBed.inject(HistoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all jobs history with auth headers', () => {
    service.getAllJobsHistory().subscribe();

    const req = httpMock.expectOne('http://localhost:8082/jobsHistory');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${fakeToken}`);
    req.flush([]);
  });

  it('should get jobs history by state with auth headers', () => {
    const state = 'SUCCESS';

    service.getJobsHistoryByState(state).subscribe();

    const req = httpMock.expectOne(`http://localhost:8082/jobsHistory/${state}`);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${fakeToken}`);
    req.flush([]);
  });

  it('should get jobs history by name with auth headers', () => {
    const name = 'myJob';

    service.getJobsHistoryByName(name).subscribe();

    const req = httpMock.expectOne(`http://localhost:8082/jobsHistory/get/${name}`);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${fakeToken}`);
    req.flush([]);
  });

  it('should return empty headers if not browser platform', () => {
    const nonBrowserService = new HistoryService(
      'server' as any,
      TestBed.inject<any>(HttpTestingController),
      mockKeycloakService
    );

    const headers = nonBrowserService['getAuthHeaders']();
    expect(headers.headers.keys().length).toBe(0);
  });

  it('should return empty headers if token is missing', () => {
    mockKeycloakService.keycloak.token = null;

    const headers = service['getAuthHeaders']();
    expect(headers.headers.keys().length).toBe(0);
  });
});
