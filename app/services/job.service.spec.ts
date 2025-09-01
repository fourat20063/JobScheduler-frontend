import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { JobService } from './job.service';
import { KeycloakService } from './keycloak/keycloak.service';
import { PLATFORM_ID } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';

describe('JobService', () => {
  let service: JobService;
  let httpMock: HttpTestingController;
  let mockKeycloakService: any;
  const fakeToken = 'fake-token';

  beforeEach(() => {
    mockKeycloakService = {
      keycloak: { token: fakeToken },
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        JobService,
        { provide: KeycloakService, useValue: mockKeycloakService },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });

    service = TestBed.inject(JobService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all jobs with auth headers', () => {
    service.getAllJobs().subscribe();

    const req = httpMock.expectOne('http://localhost:8082/jobs');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe(
      `Bearer ${fakeToken}`
    );
    req.flush([]);
  });

  it('should schedule a job with POST and auth headers', () => {
    const jobName = 'testJob';
    const url = 'http://test.com';
    const cronExpression = '* * * * *';

    service.scheduleJob(jobName, url, cronExpression).subscribe();

    const req = httpMock.expectOne('http://localhost:8082/jobs/schedule');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ jobName, url, cronExpression });
    expect(req.request.headers.get('Authorization')).toBe(
      `Bearer ${fakeToken}`
    );
    req.flush({});
  });

  it('should delete a job with DELETE and query params', () => {
    const jobName = 'deleteJob';

    service.deleteJob(jobName).subscribe();

    const req = httpMock.expectOne(
      (r) =>
        r.url === 'http://localhost:8082/jobs/delete' &&
        r.params.get('jobName') === jobName
    );
    expect(req.request.method).toBe('DELETE');
    expect(req.request.headers.get('Authorization')).toBe(
      `Bearer ${fakeToken}`
    );
    req.flush('deleted');
  });

  it('should update a job with PUT and auth headers', () => {
    const jobDTO = {
      jobName: 'job1',
      url: 'url1',
      cronExpression: 'cron1',
      version: 1,
    };

    // The service strips out the version property when sending to backend
    const expectedBackendJob = {
      jobName: 'job1',
      url: 'url1',
      cronExpression: 'cron1',
    };

    service.updateJob(jobDTO).subscribe();

    const req = httpMock.expectOne('http://localhost:8082/jobs/update');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(expectedBackendJob);

    expect(req.request.headers.get('Authorization')).toBe(
      `Bearer ${fakeToken}`
    );
    req.flush(jobDTO);
  });

  it('should run a job with POST, query params, and auth headers', () => {
    const jobName = 'runJob';

    service.runJob(jobName).subscribe();

    const req = httpMock.expectOne(
      (r) =>
        r.url === 'http://localhost:8082/jobs/trigger' &&
        r.params.get('jobName') === jobName
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe(
      `Bearer ${fakeToken}`
    );
    req.flush({});
  });

  it('should return empty headers if not browser platform', () => {
    // Create a service with PLATFORM_ID not 'browser'
    const nonBrowserService = new JobService(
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
