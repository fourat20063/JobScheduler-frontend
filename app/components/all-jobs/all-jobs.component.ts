import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { JobDisplay } from '../../models/job-display';
import { JobService } from '../../services/job.service';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DatePipe } from '@angular/common';
import cronstrue from 'cronstrue';

@Component({
  selector: 'app-all-jobs',
  templateUrl: './all-jobs.component.html',
  styleUrls: ['./all-jobs.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatSnackBarModule,
    MatTooltipModule,
    SidebarComponent,
  ],
  providers: [DatePipe],
})
export class AllJobsComponent implements OnInit {
  jobDisplays: JobDisplay[] = [];
  currentPage = 1;
  pageSize = 10;
  totalJobs = 0;
  searchQuery = '';
  Math = Math;

  constructor(
    private jobService: JobService,
    private router: Router,
    private snackBar: MatSnackBar,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.jobService.getAllJobs().subscribe({
      next: (data) => {
        this.jobDisplays = data;
        this.totalJobs = data.length;
      },
      
    });
  }

  onDelete(jobName: string | undefined): void {
    if (!jobName) {
      this.snackBar.open('Cannot delete job: missing job name', 'Close', {
        duration: 3000,
      });
      return;
    }

    if (confirm(`Are you sure you want to delete job '${jobName}'?`)) {
      // Now we know jobName is a string (not undefined)
      this.jobService.deleteJob(jobName).subscribe({
        next: () => {
          this.snackBar.open('Job deleted successfully', 'Close', {
            duration: 3000,
          });
          this.loadJobs();
        },
        error: (error) => {
          this.snackBar.open('Failed to delete job', 'Close', {
            duration: 3000,
          });
          console.error('Error deleting job:', error);
        },
      });
    }
  }

  onEdit(jobDisplay: JobDisplay): void {
    this.router.navigate(['/edit-job'], { state: { job: jobDisplay.jobDTO } });
  }

  onRun(jobName: string | undefined): void {
    if (!jobName) {
      this.snackBar.open('Cannot run job: missing job name', 'Close', {
        duration: 3000,
      });
      return;
    }

    this.snackBar.open(`Triggering job: ${jobName}...`, 'Close', {
      duration: 2000,
    });

    // Now we know jobName is a string (not undefined)
    this.jobService.runJob(jobName).subscribe({
      next: (response) => {
        this.snackBar.open(`Job "${jobName}" triggered successfully`, 'Close', {
          duration: 3000,
        });
      },
      error: (error) => {
        this.snackBar.open(`Failed to trigger job "${jobName}"`, 'Close', {
          duration: 3000,
        });
        console.error('Error triggering job:', error);
      },
    });
  }

  onAddNewJob(): void {
    this.router.navigate(['/add-job']);
  }

  getPaginatedJobs(): JobDisplay[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.jobDisplays
      .filter(
        (jobDisplay) =>
          !this.searchQuery ||
          jobDisplay.jobDTO.jobName
            .toLowerCase()
            .includes(this.searchQuery.toLowerCase())
      )
      .slice(start, end);
  }

  getPages(): number[] {
    const pageCount = Math.ceil(this.totalJobs / this.pageSize);
    return Array.from({ length: pageCount }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= Math.ceil(this.totalJobs / this.pageSize)) {
      this.currentPage = page;
    }
  }

  getReadableCronDescription(cronExpression: string): string {
    try {
      return cronstrue.toString(cronExpression); // e.g., "At 5:00 PM every day"
    } catch (error) {
      return 'Invalid cron expression';
    }
  }

  formatNextRunTime(dateTime: string): string {
    if (!dateTime) return 'Not scheduled';

    const date = new Date(dateTime); // This now includes minutes correctly
    return this.datePipe.transform(date, 'MMM d, y, h:mm a') || 'Invalid date';
  }
}
