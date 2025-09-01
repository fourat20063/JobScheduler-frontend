import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { KeycloakService } from '../../services/keycloak/keycloak.service';
import { PLATFORM_ID } from '@angular/core';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let mockKeycloakService: jasmine.SpyObj<KeycloakService>;

  beforeEach(async () => {
    mockKeycloakService = jasmine.createSpyObj('KeycloakService', ['login']);

    // Set default return value if needed
    mockKeycloakService.login.and.returnValue(Promise.resolve());

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: KeycloakService, useValue: mockKeycloakService },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call keycloakService.login() method', () => {
    component.login();
    expect(mockKeycloakService.login).toHaveBeenCalled();
  });

  it('should have login method', () => {
    expect(typeof component.login).toBe('function');
  });
});
