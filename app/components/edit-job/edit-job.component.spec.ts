import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { EditJobComponent } from './edit-job.component';
import { ReactiveFormsModule } from '@angular/forms';
import { JobService } from '../../services/job.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { of } from 'rxjs';
import { JobDTO } from '../../models/job-dto';
import { ActivatedRoute } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('EditJobComponent', () => {
  let component: EditJobComponent;
  let fixture: ComponentFixture<EditJobComponent>;
  let jobServiceSpy: jasmine.SpyObj<JobService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;
  let routerSpy: jasmine.SpyObj<Router>;
  let locationSpy: jasmine.SpyObj<Location>;

  const mockJob = JobDTO.withVersion('Job1', '* * * * *', 'http://test.com', 1);

  beforeEach(async () => {
    jobServiceSpy = jasmine.createSpyObj('JobService', ['updateJob']);
    snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open']);
    routerSpy = jasmine.createSpyObj('Router', [
      'navigate',
      'getCurrentNavigation',
    ]);
    locationSpy = jasmine.createSpyObj('Location', ['back']);

    // This is the key part - make sure the mock navigation state is properly set up
    routerSpy.getCurrentNavigation.and.returnValue({
      extras: {
        state: { job: mockJob },
      },
    } as any);

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, EditJobComponent, BrowserAnimationsModule],
      providers: [
        { provide: JobService, useValue: jobServiceSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
        { provide: Router, useValue: routerSpy },
        { provide: Location, useValue: locationSpy },
        { provide: ActivatedRoute, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EditJobComponent);
    component = fixture.componentInstance;

    // Manually set the jobDTO since the router navigation mock might not work as expected
    component.jobDTO = mockJob;

    // Trigger ngOnInit to populate the form
    component.ngOnInit();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have jobDTO set', () => {
    expect(component.jobDTO).toBeDefined();
    expect(component.jobDTO.jobName).toBe('Job1');
  });

  it('should call updateJob on valid submit', fakeAsync(() => {
    // Set up form with valid values
    component.jobForm.patchValue({
      url: 'http://test.com',
      cronExpression: '* * * * *',
    });

    jobServiceSpy.updateJob.and.returnValue(of(mockJob));

    component.onSubmit();
    tick();

    expect(jobServiceSpy.updateJob).toHaveBeenCalled();
  }));

  it('should navigate to all-jobs on successful update', fakeAsync(() => {
    // Set required form values
    component.jobForm.patchValue({
      url: 'http://test.com',
      cronExpression: '* * * * *',
    });

    jobServiceSpy.updateJob.and.returnValue(of(mockJob));

    component.onSubmit();
    tick();

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/all-jobs']);
  }));

  it('should not call updateJob if form is invalid', () => {
    // Set invalid form values
    component.jobForm.patchValue({
      url: 'invalid-url',
      cronExpression: '',
    });

    component.onSubmit();

    expect(jobServiceSpy.updateJob).not.toHaveBeenCalled();
  });

  it('should call location.back on cancel', () => {
    component.onCancel();
    expect(locationSpy.back).toHaveBeenCalled();
  });
});
