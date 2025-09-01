import { Component, ChangeDetectorRef } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { JobService } from '../../services/job.service';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-add-job',
  templateUrl: './add-job.component.html',
  styleUrls: ['./add-job.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatSnackBarModule,
    SidebarComponent,
  ],
})
export class AddJobComponent {
  jobForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private jobService: JobService,
    private router: Router,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {
    this.jobForm = this.fb.group({
      jobName: ['', [Validators.required]],
      url: ['', [Validators.required, Validators.pattern('https?://.+')]],
      cronExpression: ['', [Validators.required]],
    });
  }

  onSubmit(): void {
    if (this.jobForm.valid) {
      const { jobName, url, cronExpression } = this.jobForm.value;

      this.jobService.scheduleJob(jobName, url, cronExpression).subscribe({
        next: () => {
          this.snackBar.open('Job scheduled successfully', 'Close', {
            duration: 3000,
          });
          this.cdr.markForCheck();
          this.router.navigate(['/all-jobs']);
        },
        error: (error) => {
          console.log('error : ', error);
          this.snackBar.open('Failed to schedule job', 'Close', {
            duration: 3000,
          });
          this.cdr.markForCheck();
          console.error('Error scheduling job:', error);
        },
      });
    } else {
      this.jobForm.markAllAsTouched();
    }
  }
}
