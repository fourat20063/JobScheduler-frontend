import {
  Component,
  OnInit,
  Inject,
  PLATFORM_ID,
  ViewChild,
  HostListener,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DashboardService } from '../../services/dashboard.service';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { MatIconModule } from '@angular/material/icon';
import { JobHistory } from '../../models/job-history';
import { JobDetailsComponent } from '../job-details/job-details.component';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    BaseChartDirective,
    SidebarComponent,
    MatIconModule,
    MatDialogModule,
    MatButtonModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  totalJobs: number = 0;
  succeededJobs: number = 0;
  failedJobs: number = 0;
  jobExecutionStats: any = null;
  lastExecutions: any[] = [];
  loading: boolean = true;
  isBrowser: boolean;

  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  // Chart properties
  barChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        labels: {
          font: {
            size: 16,
            weight: 'bold',
          },
          padding: 20,
          usePointStyle: true,
          pointStyle: 'rectRounded',
        },
      },
      title: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        min: 0,
      },
    },
  };

  constructor(
    private dashboardService: DashboardService,
    @Inject(PLATFORM_ID) private platformId: Object,
    private dialog: MatDialog
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.fetchDashboardData();
  }

  // Handle window resize to make chart responsive
  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    if (this.chart && this.isBrowser) {
      setTimeout(() => {
        this.chart?.update('resize');
      }, 100);
    }
  }

  fetchDashboardData() {
    this.loading = true;
    this.dashboardService
      .getTotalJobs()
      .subscribe((data) => (this.totalJobs = data));
    this.dashboardService
      .getCountStateJobs('SUCCEEDED')
      .subscribe((data) => (this.succeededJobs = data));
    this.dashboardService
      .getCountStateJobs('FAILED')
      .subscribe((data) => (this.failedJobs = data));
    this.dashboardService.getJobHistoryDashboard().subscribe((data) => {
      this.jobExecutionStats = data;
      this.prepareBarChartData();
    });
    this.dashboardService.getLastJobsHistory().subscribe((data) => {
      this.lastExecutions = data;
      this.loading = false;
    });
  }

  // Helper method to get day names for the last 7 days
  getDayLabels(): string[] {
    const days: string[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      if (i === 0) {
        days.push('Today');
      } else if (i === 1) {
        days.push('Yesterday');
      } else {
        days.push(date.toLocaleDateString('en-US', { weekday: 'long' }));
      }
    }

    return days;
  }

  prepareBarChartData() {
    if (!this.jobExecutionStats) return;

    // Get actual day names instead of "Day X"
    const labels = this.getDayLabels();

    const successData = [
      this.jobExecutionStats.dayNum1Succ,
      this.jobExecutionStats.dayNum2Succ,
      this.jobExecutionStats.dayNum3Succ,
      this.jobExecutionStats.dayNum4Succ,
      this.jobExecutionStats.dayNum5Succ,
      this.jobExecutionStats.dayNum6Succ,
      this.jobExecutionStats.dayNum7Succ,
    ];
    const failedData = [
      this.jobExecutionStats.dayNum1Failed,
      this.jobExecutionStats.dayNum2Failed,
      this.jobExecutionStats.dayNum3Failed,
      this.jobExecutionStats.dayNum4Failed,
      this.jobExecutionStats.dayNum5Failed,
      this.jobExecutionStats.dayNum6Failed,
      this.jobExecutionStats.dayNum7Failed,
    ];
    this.barChartData = {
      labels,
      datasets: [
        { label: 'Success', data: successData, backgroundColor: '#2ecc40' },
        { label: 'Failed', data: failedData, backgroundColor: '#ff4136' },
      ],
    };

    // Better chart update handling
    if (this.isBrowser && this.chart) {
      setTimeout(() => {
        this.chart?.update('resize');
      }, 100);
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString();
  }

  hasChartData(): boolean {
    if (!this.jobExecutionStats) return false;
    const values = [
      this.jobExecutionStats.dayNum1Failed,
      this.jobExecutionStats.dayNum1Succ,
      this.jobExecutionStats.dayNum2Failed,
      this.jobExecutionStats.dayNum2Succ,
      this.jobExecutionStats.dayNum3Failed,
      this.jobExecutionStats.dayNum3Succ,
      this.jobExecutionStats.dayNum4Failed,
      this.jobExecutionStats.dayNum4Succ,
      this.jobExecutionStats.dayNum5Failed,
      this.jobExecutionStats.dayNum5Succ,
      this.jobExecutionStats.dayNum6Failed,
      this.jobExecutionStats.dayNum6Succ,
      this.jobExecutionStats.dayNum7Failed,
      this.jobExecutionStats.dayNum7Succ,
    ];
    return values.some((v) => v > 0);
  }

  showJobDetails(job: JobHistory): void {
    this.dialog.open(JobDetailsComponent, {
      width: '600px',
      data: job,
    });
  }
}
