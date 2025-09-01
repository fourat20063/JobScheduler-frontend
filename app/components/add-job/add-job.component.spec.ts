import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { AddJobComponent } from './add-job.component';
import { JobService } from '../../services/job.service';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NO_ERRORS_SCHEMA } from '@angular/core';

// Mock JobDTO class
class JobDTO {
  constructor(
    public jobName: string,
    public url: string,
    public cronExpression: string,
    public version: number
  ) {}
}

describe('AddJobComponent', () => {
  let component: AddJobComponent;
  let fixture: ComponentFixture<AddJobComponent>;
  let jobServiceSpy: jasmine.SpyObj<JobService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    const jobSpy = jasmine.createSpyObj('JobService', ['scheduleJob']);
    const routerSpyObj = jasmine.createSpyObj('Router', ['navigate']);
    const snackBarSpyObj = jasmine.createSpyObj('MatSnackBar', ['open']);

    await TestBed.configureTestingModule({
      imports: [AddJobComponent, ReactiveFormsModule, BrowserAnimationsModule],
      providers: [
        { provide: JobService, useValue: jobSpy },
        { provide: Router, useValue: routerSpyObj },
        { provide: MatSnackBar, useValue: snackBarSpyObj },
        { provide: ActivatedRoute, useValue: { snapshot: {} } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(AddJobComponent);
    component = fixture.componentInstance;
    jobServiceSpy = TestBed.inject(JobService) as jasmine.SpyObj<JobService>;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;

    // Don't call fixture.detectChanges() to avoid RouterLink issues
  });

  it('should create component and form controls', () => {
    expect(component).toBeTruthy();
    expect(component.jobForm).toBeTruthy();
    expect(component.jobForm.controls['jobName']).toBeTruthy();
    expect(component.jobForm.controls['url']).toBeTruthy();
    expect(component.jobForm.controls['cronExpression']).toBeTruthy();
  });

  it('should mark all fields as touched if form is invalid on submit', () => {
    spyOn(component.jobForm, 'markAllAsTouched');
    component.jobForm.setValue({ jobName: '', url: '', cronExpression: '' }); // invalid
    component.onSubmit();
    expect(component.jobForm.markAllAsTouched).toHaveBeenCalled();
  });

  it('should call scheduleJob service method on valid submit', fakeAsync(() => {
    const mockJobDTO = new JobDTO(
      'TestJob',
      'http://example.com',
      '* * * * *',
      1
    );
    jobServiceSpy.scheduleJob.and.returnValue(of(mockJobDTO));

    component.jobForm.setValue({
      jobName: 'TestJob',
      url: 'http://example.com',
      cronExpression: '* * * * *',
    });

    component.onSubmit();
    tick();

    expect(jobServiceSpy.scheduleJob).toHaveBeenCalledWith(
      'TestJob',
      'http://example.com',
      '* * * * *'
    );
  }));

  it('should navigate to all-jobs on successful submit', fakeAsync(() => {
    const mockJobDTO = new JobDTO(
      'TestJob',
      'http://example.com',
      '* * * * *',
      1
    );
    jobServiceSpy.scheduleJob.and.returnValue(of(mockJobDTO));

    component.jobForm.setValue({
      jobName: 'TestJob',
      url: 'http://example.com',
      cronExpression: '* * * * *',
    });

    component.onSubmit();
    tick();

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/all-jobs']);
  }));
});
