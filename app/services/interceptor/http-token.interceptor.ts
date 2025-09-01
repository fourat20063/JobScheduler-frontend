import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpHeaders, HttpInterceptor, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { KeycloakService } from '../keycloak/keycloak.service';

@Injectable()
export class HttpTokenInterceptor implements HttpInterceptor {

  constructor(private keycloakService: KeycloakService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return this.addTokenToRequest(request, next).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle 401 Unauthorized - token might be expired
        if (error.status === 401) {
          return this.handle401Error(request, next);
        }
        return throwError(() => error);
      })
    );
  }

  private addTokenToRequest(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.keycloakService.keycloak?.token;
    
    if (token && !this.keycloakService.keycloak.isTokenExpired()) {
      const authReq = request.clone({
        headers: request.headers.set('Authorization', `Bearer ${token}`)
      });
      return next.handle(authReq);
    }
    
    return next.handle(request);
  }

  private handle401Error(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Try to refresh the token
    return new Observable(observer => {
      this.keycloakService.keycloak.updateToken(30)
        .then((refreshed) => {
          if (refreshed) {
            // Token was refreshed, retry the request
            const authReq = request.clone({
              headers: request.headers.set('Authorization', `Bearer ${this.keycloakService.keycloak.token}`)
            });
            next.handle(authReq).subscribe(observer);
          } else {
            // Token is still valid, but 401 occurred - might be authorization issue
            observer.error(new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' }));
          }
        })
        .catch(() => {
          // Token refresh failed, redirect to login
          this.keycloakService.login();
          observer.error(new HttpErrorResponse({ status: 401, statusText: 'Token refresh failed' }));
        });
    });
  }
}