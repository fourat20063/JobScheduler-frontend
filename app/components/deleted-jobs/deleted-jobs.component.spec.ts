import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { DeletedJobsComponent } from './deleted-jobs.component';
import { DeleteService } from '../../services/delete.service';
import { of } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DatePipe } from '@angular/common';
import { DeletedJobDTO } from '../../models/deleted-job-dto';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('DeletedJobsComponent', () => {
  let component: DeletedJobsComponent;
  let fixture: ComponentFixture<DeletedJobsComponent>;
  let deleteServiceSpy: jasmine.SpyObj<DeleteService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;

  const mockJobs = [
    new DeletedJobDTO({ jobName: 'Job1' }),
    new DeletedJobDTO({ jobName: 'Job2' }),
    new DeletedJobDTO({ jobName: 'AnotherJob' }),
  ];

  beforeEach(async () => {
    const deleteServiceMock = jasmine.createSpyObj('DeleteService', [
      'getAllDeletedJobs',
      'rescheduleJob',
    ]);
    const snackBarMock = jasmine.createSpyObj('MatSnackBar', ['open']);

    // Set default return values
    deleteServiceMock.getAllDeletedJobs.and.returnValue(of([]));
    deleteServiceMock.rescheduleJob.and.returnValue(of({}));

    await TestBed.configureTestingModule({
      imports: [DeletedJobsComponent, NoopAnimationsModule],
      providers: [
        DatePipe,
        { provide: DeleteService, useValue: deleteServiceMock },
        { provide: MatSnackBar, useValue: snackBarMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DeletedJobsComponent);
    component = fixture.componentInstance;
    deleteServiceSpy = TestBed.inject(
      DeleteService
    ) as jasmine.SpyObj<DeleteService>;
    snackBarSpy = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;

    // Initialize component properties
    component.deletedJobs = [];
    component.totalJobs = 0;
    component.pageSize = 10;
    component.currentPage = 1;
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('should load deleted jobs on init', () => {
    deleteServiceSpy.getAllDeletedJobs.and.returnValue(of(mockJobs));
    component.ngOnInit();
    expect(deleteServiceSpy.getAllDeletedJobs).toHaveBeenCalled();
  });

  it('should set deletedJobs and totalJobs on successful load', () => {
    deleteServiceSpy.getAllDeletedJobs.and.returnValue(of(mockJobs));
    component.loadDeletedJobs();
    expect(component.deletedJobs.length).toBe(3);
    expect(component.totalJobs).toBe(3);
  });

  it('should filter jobs based on searchQuery in getPaginatedJobs', () => {
    component.deletedJobs = mockJobs;
    component.searchQuery = 'job';
    const filtered = component.getPaginatedJobs();
    expect(filtered.length).toBe(3); // 'job' matches 'Job1', 'Job2', 'AnotherJob' case insensitive
    component.searchQuery = 'another';
    const filtered2 = component.getPaginatedJobs();
    expect(filtered2.length).toBe(1);
    expect(filtered2[0].jobName).toBe('AnotherJob');
  });

  it('should calculate pages correctly in getPages', () => {
    component.deletedJobs = mockJobs;
    component.pageSize = 2;
    component.searchQuery = '';
    const pages = component.getPages();
    expect(pages.length).toBe(2);
    expect(pages).toEqual([1, 2]);
  });

  it('should go to the specified page in goToPage', () => {
    component.currentPage = 1;
    component.goToPage(2);
    expect(component.currentPage).toBe(2);
  });

  it('should format date correctly with DatePipe', () => {
    const dateStr = '2023-06-20T12:00:00Z';
    const formatted = component.formatDeletedAtTime(dateStr);
    expect(formatted).toContain('2023'); // Basic check that format returns something with year
  });

  it('should return N/A if formatDeletedAtTime gets falsy input', () => {
    expect(component.formatDeletedAtTime('')).toBe('N/A');
    expect(component.formatDeletedAtTime(null as any)).toBe('N/A');
  });

  it('should return "Runs on schedule" for any cron expression', () => {
    expect(component.getReadableCronDescription('0 0 * * *')).toBe(
      'Runs on schedule'
    );
    expect(component.getReadableCronDescription('')).toBe('N/A');
  });

  describe('restoreJob', () => {
    beforeEach(() => {
      component.deletedJobs = mockJobs;
    });

    it('should call rescheduleJob service method', fakeAsync(() => {
      deleteServiceSpy.rescheduleJob.and.returnValue(
        of({
          statusCode: '200',
          statusMsg: 'success',
        })
      );
      const jobName = 'Job1';

      component.restoreJob(jobName);
      tick();

      expect(deleteServiceSpy.rescheduleJob).toHaveBeenCalledWith(jobName);
    }));

    it('should do nothing if jobName is falsy', () => {
      component.restoreJob('');
      expect(deleteServiceSpy.rescheduleJob).not.toHaveBeenCalled();
    });
  });
});
