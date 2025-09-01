import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SidebarComponent } from './sidebar.component';
import { KeycloakService } from '../../services/keycloak/keycloak.service';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;
  let mockKeycloakService: jasmine.SpyObj<KeycloakService>;

  beforeEach(async () => {
    mockKeycloakService = jasmine.createSpyObj('KeycloakService', ['logout']);

    await TestBed.configureTestingModule({
      imports: [SidebarComponent, RouterTestingModule, MatIconModule],
      providers: [{ provide: KeycloakService, useValue: mockKeycloakService }]
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the sidebar component', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct navigation items', () => {
    expect(component.navItems.length).toBe(5);
    expect(component.navItems[0].label).toBe('Dashboard');
    expect(component.navItems[0].icon).toBe('dashboard');
    expect(component.navItems[0].route).toBe('/dashboard');
  });

  it('should call logout on keycloakService when logout is called', async () => {
    mockKeycloakService.logout.and.returnValue(Promise.resolve());
    await component.logout();
    expect(mockKeycloakService.logout).toHaveBeenCalled();
  });
});
