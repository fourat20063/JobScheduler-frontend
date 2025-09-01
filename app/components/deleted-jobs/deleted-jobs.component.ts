import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { DeletedJobDTO } from '../../models/deleted-job-dto';
import { DeleteService } from '../../services/delete.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-deleted-jobs',
  templateUrl: './deleted-jobs.component.html',
  styleUrls: ['./deleted-jobs.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    SidebarComponent,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  providers: [DatePipe],
})
export class DeletedJobsComponent implements OnInit {
  deletedJobs: DeletedJobDTO[] = [];
  searchQuery: string = '';

  // Pagination variables
  currentPage: number = 1;
  pageSize: number = 10;
  totalJobs: number = 0;

  Math = Math; // To use Math in the template

  constructor(
    private deleteService: DeleteService,
    private datePipe: DatePipe,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadDeletedJobs();
  }

  loadDeletedJobs(): void {
    this.deleteService.getAllDeletedJobs().subscribe({
      next: (data) => {
        this.deletedJobs = data.map((item) => new DeletedJobDTO(item));
        this.totalJobs = this.deletedJobs.length;
      },
      error: (error) => {
        console.error('Error fetching deleted jobs:', error);
      },
    });
  }

  getPaginatedJobs(): DeletedJobDTO[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.deletedJobs
      .filter(
        (job) =>
          !this.searchQuery ||
          job.jobName.toLowerCase().includes(this.searchQuery.toLowerCase())
      )
      .slice(start, end);
  }

  getPages(): number[] {
    const filteredJobs = this.deletedJobs.filter(
      (job) =>
        !this.searchQuery ||
        job.jobName.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
    const pageCount = Math.ceil(filteredJobs.length / this.pageSize);
    return Array.from({ length: pageCount }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    this.currentPage = page;
  }

  formatDeletedAtTime(time: string): string {
    if (!time) return 'N/A';
    const formattedTime = this.datePipe.transform(time, 'MMM d, y, h:mm a');
    return formattedTime || 'N/A';
  }

  getReadableCronDescription(cronExpression: string): string {
    if (!cronExpression) return 'N/A';
    return 'Runs on schedule';
  }

  restoreJob(jobName: string): void {
    if (!jobName) return;

    // Find the job and mark it as restoring
    const job = this.deletedJobs.find((j) => j.jobName === jobName);
    if (job) {
      job.isRestoring = true;
    }

    this.deleteService.rescheduleJob(jobName).subscribe({
      next: (response) => {
        this.snackBar.open('Job rescheduled successfully', 'Close', {
          duration: 3000,
        });
        console.log(`Job ${jobName} restored successfully`, response);
        // Reload the deleted jobs list after successful restoration
        this.loadDeletedJobs();
      },
      error: (error) => {
        console.log('error : ', error);
        this.snackBar.open('Failed to schedule job', 'Close', {
          duration: 3000,
        });
        console.error(`Error restoring job ${jobName}:`, error);
        // Reset the restoring flag
        if (job) {
          job.isRestoring = false;
        }
      },
    });
  }
}
