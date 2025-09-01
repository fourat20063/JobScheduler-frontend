import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { JobDTO } from '../models/job-dto';
import { JobDisplay } from '../models/job-display';
import { PLATFORM_ID, Inject } from '@angular/core';
import { KeycloakService } from './keycloak/keycloak.service'; // Adjust the import path
import { isPlatformBrowser } from '@angular/common';
import { HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class JobService {
  private path = 'http://localhost:8082/jobs';

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient,
    private keycloakService: KeycloakService
  ) {}

  getAllJobs(): Observable<JobDisplay[]> {
    return this.http.get<JobDisplay[]>(this.path, this.getAuthHeaders());
  }

  scheduleJob(
    jobName: string,
    url: string,
    cronExpression: string
  ): Observable<JobDTO> {
    const job = { jobName, url, cronExpression }; // adapte le nom des champs si nécessaire

    return this.http.post<JobDTO>(
      `${this.path}/schedule`,
      job,
      this.getAuthHeaders()
    );
  }

  deleteJob(jobName: string): Observable<string> {
    const params = new HttpParams().set('jobName', jobName);

    return this.http.delete<string>(`${this.path}/delete`, {
      params,
      ...this.getAuthHeaders(),
    });
  }

  updateJob(jobDTO: JobDTO): Observable<JobDTO> {
    // Convert from our model to backend expected format
    const backendJob = {
      jobName: jobDTO.jobName,
      url: jobDTO.url,
      cronExpression: jobDTO.cronExpression,
    };

    return this.http.put<JobDTO>(
      `${this.path}/update`,
      backendJob,
      this.getAuthHeaders()
    );
  }
  runJob(jobName: string): Observable<any> {
    const params = new HttpParams().set('jobName', jobName);
    return this.http.post<any>(`${this.path}/trigger`, null, {
      params,
      ...this.getAuthHeaders(),
    });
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
        Authorization: `Bearer ${token}`,
      }),
    };
  }
}
