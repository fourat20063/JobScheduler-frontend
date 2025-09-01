import { Routes } from '@angular/router';
import { AllJobsComponent } from './components/all-jobs/all-jobs.component';
import { AddJobComponent } from './components/add-job/add-job.component';
import { EditJobComponent } from './components/edit-job/edit-job.component';
import { JobHistoryComponent } from './components/job-history/job-history.component';
import { DeletedJobsComponent } from './components/deleted-jobs/deleted-jobs.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { LoginComponent } from './components/login/login.component';
import { authGuard } from '../app/services/guard/guard.service';
export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard],
  },
  { path: 'all-jobs', component: AllJobsComponent },
  { path: 'add-job', component: AddJobComponent },
  { path: 'edit-job', component: EditJobComponent },
  { path: 'jobs-history', component: JobHistoryComponent },
  { path: 'deleted-jobs', component: DeletedJobsComponent },
  { path: 'login', component: LoginComponent },
  // Add other routes as needed
];
