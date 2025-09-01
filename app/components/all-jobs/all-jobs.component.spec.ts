import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { AllJobsComponent } from './all-jobs.component';
import { JobService } from '../../services/job.service';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { JobDisplay } from '../../models/job-display';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('AllJobsComponent', () => {
  let component: AllJobsComponent;
  let fixture: ComponentFixture<AllJobsComponent>;
  let jobServiceSpy: jasmine.SpyObj<JobService>;
  let routerSpy: jasmine.SpyObj<Router>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;

  beforeEach(async () => {
    jobServiceSpy = jasmine.createSpyObj('JobService', [
      'getAllJobs',
      'deleteJob',
      'runJob',
    ]);
    snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    // Set default return values
    jobServiceSpy.getAllJobs.and.returnValue(of([]));
    jobServiceSpy.deleteJob.and.returnValue(of('success'));
    jobServiceSpy.runJob.and.returnValue(of({}));

    await TestBed.configureTestingModule({
      imports: [AllJobsComponent, NoopAnimationsModule],
      providers: [
        { provide: JobService, useValue: jobServiceSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AllJobsComponent);
    component = fixture.componentInstance;

    // Initialize component properties
    component.jobDisplays = [];
    component.totalJobs = 0;
    component.pageSize = 10;
    component.currentPage = 1;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call getAllJobs service method', () => {
    const mockJobs: JobDisplay[] = [
      {
        jobDTO: { jobName: 'Job1', url: '', cronExpression: '', version: 0 },
      } as any,
      {
        jobDTO: { jobName: 'Job2', url: '', cronExpression: '', version: 0 },
      } as any,
    ];
    jobServiceSpy.getAllJobs.and.returnValue(of(mockJobs));

    component.loadJobs(); // Call method directly instead of triggering ngOnInit

    expect(component.jobDisplays.length).toBe(2);
    expect(component.totalJobs).toBe(2);
    expect(jobServiceSpy.getAllJobs).toHaveBeenCalled();
  });

  it('should call deleteJob service method', fakeAsync(() => {
    spyOn(window, 'confirm').and.returnValue(true);

    component.onDelete('Job1');
    tick();

    expect(jobServiceSpy.deleteJob).toHaveBeenCalledWith('Job1');
  }));

  it('should navigate to edit job page', () => {
    const jobDisplay = {
      jobDTO: { jobName: 'Job1', url: '', cronExpression: '', version: 0 },
    } as any;

    component.onEdit(jobDisplay);

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/edit-job'], {
      state: { job: jobDisplay.jobDTO },
    });
  });

  it('should call runJob service method', fakeAsync(() => {
    component.onRun('Job1');
    tick();

    expect(jobServiceSpy.runJob).toHaveBeenCalledWith('Job1');
  }));

  it('should change page if valid', () => {
    component.totalJobs = 25;
    component.pageSize = 10;

    component.goToPage(2);

    expect(component.currentPage).toBe(2);
  });

  it('should return correct page array', () => {
    component.totalJobs = 25;
    component.pageSize = 10;

    const pages = component.getPages();

    expect(pages).toEqual([1, 2, 3]);
  });
});
