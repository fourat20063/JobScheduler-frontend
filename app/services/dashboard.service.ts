import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PLATFORM_ID, Inject } from '@angular/core';
import { KeycloakService } from './keycloak/keycloak.service'; // Adjust the import path
import { isPlatformBrowser } from '@angular/common';
import { HttpHeaders } from '@angular/common/http';


@Injectable({ providedIn: 'root' })
export class DashboardService {
  private path = 'http://localhost:8082';

  constructor( @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient,
    private keycloakService: KeycloakService) {}

  getJobHistoryDashboard(): Observable<any> {
    return this.http.get(`${this.path}/jobsHistoryDashboard`,this.getAuthHeaders());
  }

  getTotalJobs(): Observable<number> {
    return this.http.get<number>(`${this.path}/countJobs`, this.getAuthHeaders());
  }

  getCountStateJobs(state: string): Observable<number> {
    return this.http.get<number>(
      `${this.path}/countStateJobsDashboard/${state}`, this.getAuthHeaders()
    );
  }

  getLastJobsHistory(): Observable<any[]> {
    return this.http.get<any[]>(`${this.path}/lastJobsHistoryDashboard`, this.getAuthHeaders());
  }

  private getAuthHeaders(): { headers: HttpHeaders } {
    if (!isPlatformBrowser(this.platformId)) {
      // Pas de token en SSR
      return { headers: new HttpHeaders() };
    }

    const token = this.keycloakService.keycloak?.token;
    if (!token) {
      console.warn('Aucun token disponible pour les requêtes sécurisées.');
      return { headers: new HttpHeaders() };
    }

    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      })
    };
  }
}
