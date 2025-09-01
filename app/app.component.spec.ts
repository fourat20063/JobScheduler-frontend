import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { KeycloakService } from './services/keycloak/keycloak.service';
import { PLATFORM_ID } from '@angular/core';
import { of, throwError } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let component: AppComponent;
  let keycloakServiceSpy: jasmine.SpyObj<KeycloakService>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('KeycloakService', ['init']);

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        { provide: KeycloakService, useValue: spy },
        { provide: PLATFORM_ID, useValue: 'browser' }, // test as browser environment
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    keycloakServiceSpy = TestBed.inject(KeycloakService) as jasmine.SpyObj<KeycloakService>;
  });

  it('should create the app component', () => {
    expect(component).toBeTruthy();
  });

  it('should call keycloakService.init on ngAfterViewInit in browser', async () => {
    keycloakServiceSpy.init.and.returnValue(Promise.resolve());

    component.ngAfterViewInit();

    expect(keycloakServiceSpy.init).toHaveBeenCalled();
  });

  it('should not call keycloakService.init if not browser platform', async () => {
  // Reset the TestBed to clear previous configuration
  TestBed.resetTestingModule();

  // Create fresh spy
  keycloakServiceSpy = jasmine.createSpyObj('KeycloakService', ['init']);

  // Configure TestBed again with 'server' platform and fresh spy
  await TestBed.configureTestingModule({
    imports: [AppComponent],
    providers: [
      { provide: KeycloakService, useValue: keycloakServiceSpy },
      { provide: PLATFORM_ID, useValue: 'server' }, // non-browser platform here
    ],
  }).compileComponents();

  const fixture = TestBed.createComponent(AppComponent);
  const component = fixture.componentInstance;

  // Reset calls count
  keycloakServiceSpy.init.calls.reset();

  component.ngAfterViewInit();

  expect(keycloakServiceSpy.init).not.toHaveBeenCalled();
});


  it('should catch and log error on keycloakService.init failure', async () => {
    const error = new Error('init failed');
    keycloakServiceSpy.init.and.returnValue(Promise.reject(error));
    spyOn(console, 'error');

    await component.ngAfterViewInit();

    expect(console.error).toHaveBeenCalledWith('Keycloak initialization failed', error);
  });
});
