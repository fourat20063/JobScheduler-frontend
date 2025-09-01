import { TestBed } from '@angular/core/testing';
import { TokenService } from './token.service';

describe('TokenService', () => {
  let service: TokenService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TokenService],
    });

    service = TestBed.inject(TokenService);

    // Mock localStorage methods
    spyOn(localStorage, 'getItem').and.callFake((key: string) => {
      if (key === 'token') return 'dummy-token';
      return null;
    });
    spyOn(localStorage, 'setItem').and.callFake(() => {});
    spyOn(localStorage, 'clear').and.callFake(() => {});
  });

  it('should set token in localStorage', () => {
    service.token = 'test-token';
    expect(localStorage.setItem).toHaveBeenCalledWith('token', 'test-token');
  });

  it('should get token from localStorage', () => {
    expect(service.token).toBe('dummy-token');
  });

  it('should return false for isTokenValid when no token', () => {
    (localStorage.getItem as jasmine.Spy).and.returnValue(null);
    expect(service.isTokenValid()).toBeFalse();
  });

  it('should have isTokenValid method', () => {
    expect(typeof service.isTokenValid).toBe('function');
  });

  it('should have isTokenNotValid method', () => {
    expect(typeof service.isTokenNotValid).toBe('function');
  });

  it('isTokenNotValid should return opposite of isTokenValid', () => {
    spyOn(service, 'isTokenValid').and.returnValue(true);
    expect(service.isTokenNotValid()).toBeFalse();

    (service.isTokenValid as jasmine.Spy).and.returnValue(false);
    expect(service.isTokenNotValid()).toBeTrue();
  });

  it('should return empty array for userRoles when no token', () => {
    (localStorage.getItem as jasmine.Spy).and.returnValue(null);
    expect(service.userRoles).toEqual([]);
  });

  it('should have userRoles property descriptor', () => {
    const descriptor = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(service),
      'userRoles'
    );
    expect(descriptor).toBeDefined();
    expect(descriptor?.get).toBeDefined();
  });
});
