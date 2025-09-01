import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';
import { DeleteService } from './delete.service';
import { KeycloakService } from './keycloak/keycloak.service';
import { PLATFORM_ID } from '@angular/core';

describe('DeleteService', () => {
  let service: DeleteService;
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
        DeleteService,
        { provide: KeycloakService, useValue: mockKeycloakService },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });

    service = TestBed.inject(DeleteService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all deleted jobs with auth headers', () => {
    service.getAllDeletedJobs().subscribe();

    const req = httpMock.expectOne('http://localhost:8082/deletedJobs');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${fakeToken}`);
    req.flush([]);
  });

  it('should reschedule job with POST, query params and auth headers', () => {
    const jobName = 'testJob';

    service.rescheduleJob(jobName).subscribe();

    const req = httpMock.expectOne(
      (r) =>
        r.url === 'http://localhost:8082/deletedJobs/reschedule' &&
        r.params.get('jobName') === jobName
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${fakeToken}`);
    expect(req.request.body).toBeNull();
    req.flush({ success: true });
  });

  it('should return empty headers if not browser platform', () => {
    const nonBrowserService = new DeleteService(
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
