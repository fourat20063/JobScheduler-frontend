import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobDetailsComponent } from './job-details.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { JobHistory } from '../../models/job-history';

describe('JobDetailsComponent', () => {
  let component: JobDetailsComponent;
  let fixture: ComponentFixture<JobDetailsComponent>;

  const mockJob: JobHistory = new JobHistory(
    '1',
    'manual',
    'TestJob',
    '2025-06-21T12:00:00Z',
    'SUCCEEDED',
    'No errors',
    'stack trace here'
  );

  const matDialogRefStub = {
    close: jasmine.createSpy('close'),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JobDetailsComponent],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: mockJob },
        { provide: MatDialogRef, useValue: matDialogRefStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have injected job data', () => {
    expect(component.job).toBe(mockJob);
    expect(component.job.jobName).toBe('TestJob');
  });
});
