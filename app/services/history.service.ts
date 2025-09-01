import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { JobHistory } from '../models/job-history';
import { Observable } from 'rxjs';
import { PLATFORM_ID, Inject } from '@angular/core';
import { KeycloakService } from './keycloak/keycloak.service'; 
import { isPlatformBrowser } from '@angular/common';
import { HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class HistoryService {
  private path = 'http://localhost:8082/jobsHistory';

  constructor(@Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient,
    private keycloakService: KeycloakService) {}

  getAllJobsHistory(): Observable<JobHistory[]> {
    return this.http.get<JobHistory[]>(this.path, this.getAuthHeaders());
  }

  getJobsHistoryByState(state: string): Observable<JobHistory[]> {
    return this.http.get<JobHistory[]>(`${this.path}/${state}`, this.getAuthHeaders());
  }

  getJobsHistoryByName(name: string): Observable<JobHistory[]> {
    return this.http.get<JobHistory[]>(`${this.path}/get/${name}`, this.getAuthHeaders());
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
