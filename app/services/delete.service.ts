import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DeletedJobDTO } from '../models/deleted-job-dto';
import { ResponseDTO } from '../models/response-dto';
import { PLATFORM_ID, Inject } from '@angular/core';
import { KeycloakService } from './keycloak/keycloak.service'; // Adjust the import path
import { isPlatformBrowser } from '@angular/common';
import { HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class DeleteService {
  private path = 'http://localhost:8082/deletedJobs';

  constructor(@Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient,
    private keycloakService: KeycloakService) {}

  getAllDeletedJobs(): Observable<DeletedJobDTO[]> {
    return this.http.get<DeletedJobDTO[]>(this.path, this.getAuthHeaders());
  }

  rescheduleJob(jobName: string): Observable<ResponseDTO> {
    const params = new HttpParams().set('jobName', jobName);
    return this.http.post<ResponseDTO>(`${this.path}/reschedule`, null, {
      params,
      ...this.getAuthHeaders()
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
        Authorization: `Bearer ${token}`
      })
    };
  }
}
