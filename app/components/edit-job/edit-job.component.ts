import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { JobDTO } from '../../models/job-dto';
import { JobService } from '../../services/job.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-edit-job',
  standalone: true,
  templateUrl: './edit-job.component.html',
  styleUrl: './edit-job.component.scss',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
})
export class EditJobComponent implements OnInit {
  jobForm: FormGroup;
  jobDTO: JobDTO;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private location: Location,
    private jobService: JobService,
    private snackBar: MatSnackBar
  ) {
    // Get the job data passed from the navigation state
    const navigation = this.router.getCurrentNavigation();
    this.jobDTO = navigation?.extras.state?.['job'];

    // If no job is provided, navigate back
    if (!this.jobDTO) {
      this.router.navigate(['/all-jobs']);
    }

    // Initialize the form
    this.jobForm = this.fb.group({
      jobName: [{ value: '', disabled: true }, Validators.required],
      url: ['', [Validators.required, Validators.pattern('https?://.+')]],
      cronExpression: ['', Validators.required],
      version: [{ value: 0, disabled: true }]
    });
  }

  ngOnInit(): void {
    // Populate the form with the job data
    if (this.jobDTO) {
      this.jobForm.patchValue({
        jobName: this.jobDTO.jobName,
        url: this.jobDTO.url,
        cronExpression: this.jobDTO.cronExpression,
        version: this.jobDTO.version
      });
    }
  }

  onSubmit(): void {
    if (this.jobForm.valid) {
      const updatedJob = JobDTO.withVersion(
        this.jobDTO.jobName,
        this.jobForm.get('cronExpression')?.value,
        this.jobForm.get('url')?.value,
        this.jobDTO.version
      );

      this.jobService.updateJob(updatedJob).subscribe({
        next: () => {
          this.snackBar.open('Job updated successfully', 'Close', {
            duration: 3000,
          });
          this.router.navigate(['/all-jobs']);
        },
        error: (error) => {
          this.snackBar.open('Failed to update job', 'Close', {
            duration: 3000,
          });
          console.error('Error updating job:', error);
        },
      });
    }
  }

  onCancel(): void {
    this.location.back();
  }
}
