import { UserProfile } from './user-profile';

describe('UserProfile Interface', () => {
  it('should allow creating a valid user profile object', () => {
    const profile: UserProfile = {
      username: 'johnDoe',
      email: 'john@example.com',
      firstName: 'John',
      lastName: 'Doe',
      token: 'abc123token'
    };

    expect(profile.username).toBe('johnDoe');
    expect(profile.email).toBe('john@example.com');
    expect(profile.firstName).toBe('John');
    expect(profile.lastName).toBe('Doe');
    expect(profile.token).toBe('abc123token');
  });

  it('should allow partial user profile objects', () => {
    const partialProfile: UserProfile = {
      username: 'janeDoe'
    };

    expect(partialProfile.username).toBe('janeDoe');
    expect(partialProfile.email).toBeUndefined();
    expect(partialProfile.firstName).toBeUndefined();
  });
});
