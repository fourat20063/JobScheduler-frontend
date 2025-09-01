import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';
import { DashboardService } from './dashboard.service';
import { KeycloakService } from './keycloak/keycloak.service';
import { PLATFORM_ID } from '@angular/core';

describe('DashboardService', () => {
  let service: DashboardService;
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
        DashboardService,
        { provide: KeycloakService, useValue: mockKeycloakService },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });

    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get job history dashboard with auth headers', () => {
    service.getJobHistoryDashboard().subscribe();

    const req = httpMock.expectOne('http://localhost:8082/jobsHistoryDashboard');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${fakeToken}`);
    req.flush([]);
  });

  it('should get total jobs count with auth headers', () => {
    service.getTotalJobs().subscribe();

    const req = httpMock.expectOne('http://localhost:8082/countJobs');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${fakeToken}`);
    req.flush(42);
  });

  it('should get count state jobs with auth headers', () => {
    const state = 'SUCCESS';

    service.getCountStateJobs(state).subscribe();

    const req = httpMock.expectOne(`http://localhost:8082/countStateJobsDashboard/${state}`);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${fakeToken}`);
    req.flush(10);
  });

  it('should get last jobs history with auth headers', () => {
    service.getLastJobsHistory().subscribe();

    const req = httpMock.expectOne('http://localhost:8082/lastJobsHistoryDashboard');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${fakeToken}`);
    req.flush([]);
  });

  it('should return empty headers if not browser platform', () => {
    const nonBrowserService = new DashboardService(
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
