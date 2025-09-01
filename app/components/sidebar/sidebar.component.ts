import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

import { KeycloakService } from '../../services/keycloak/keycloak.service';


@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent {
  navItems = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'All Jobs', icon: 'list', route: '/all-jobs' },
    { label: 'Add New Job', icon: 'add_circle', route: '/add-job' },
    {
      label: 'Execution History',
      icon: 'history',
      route: '/jobs-history',
    },
    { label: 'Deleted Jobs', icon: 'delete', route: '/deleted-jobs' },
  ];

  constructor(private keycloakService: KeycloakService) {}
  async logout() {
    await this.keycloakService.logout();
  }
}
