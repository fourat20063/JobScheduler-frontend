import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { HistoryService } from '../../services/history.service';
import { JobHistory } from '../../models/job-history';
import { JobDetailsComponent } from '../job-details/job-details.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-job-history',
  templateUrl: './job-history.component.html',
  styleUrls: ['./job-history.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatTooltipModule,
    MatDialogModule,
    SidebarComponent,
  ],
})
export class JobHistoryComponent implements OnInit {
  jobHistoryList: JobHistory[] = [];
  filteredJobHistoryList: JobHistory[] = [];
  searchTerm: string = '';
  selectedState: string = '';

  // Pagination properties
  currentPage: number = 1;
  pageSize: number = 10;
  totalItems: number = 0;
  Math = Math; // Make Math available in the template

  constructor(private historyService: HistoryService, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.loadAllJobsHistory();
  }

  loadAllJobsHistory(): void {
    this.historyService.getAllJobsHistory().subscribe(
      (data) => {
        this.jobHistoryList = data;
        this.applyFilters();
      },
      (error) => {
        console.error('Error fetching job history:', error);
      }
    );
  }

  applyFilters(): void {
    // If we have a state filter, fetch from backend
    if (this.selectedState) {
      this.historyService.getJobsHistoryByState(this.selectedState).subscribe(
        (data) => {
          // Apply search filter on the state-filtered data
          this.filteredJobHistoryList = data.filter(job => 
            !this.searchTerm || 
            job.jobName.toLowerCase().includes(this.searchTerm.toLowerCase())
          );
          this.totalItems = this.filteredJobHistoryList.length;
          this.currentPage = 1;
        },
        (error) => {
          console.error('Error fetching jobs by state:', error);
        }
      );
    } else {
      // If no state filter, just apply search filter on all data
      this.filteredJobHistoryList = this.jobHistoryList.filter(job => 
        !this.searchTerm || 
        job.jobName.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
      this.totalItems = this.filteredJobHistoryList.length;
      this.currentPage = 1;
    }
  }

  onSearch(): void {
    // Reset to page 1 when searching
    this.currentPage = 1;
    this.applyFilters();
  }

  onStateChange(): void {
    // Reset to page 1 when changing state
    this.currentPage = 1;
    this.applyFilters();
  }

  showJobDetails(job: JobHistory): void {
    this.dialog.open(JobDetailsComponent, {
      width: '600px',
      data: job,
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedState = '';
    this.applyFilters();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString();
  }

  // Pagination methods
  getPaginatedData(): JobHistory[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.filteredJobHistoryList.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.getPages().length) {
      this.currentPage = page;
    }
  }

  getPages(): number[] {
    const pageCount = Math.ceil(this.totalItems / this.pageSize);
    return Array.from({ length: pageCount }, (_, i) => i + 1);
  }
}
