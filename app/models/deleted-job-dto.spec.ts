import { DeletedJobDTO } from './deleted-job-dto';

describe('DeletedJobDTO', () => {
  it('should create an instance', () => {
    expect(new DeletedJobDTO()).toBeTruthy();
  });

  it('should create an instance with default values', () => {
    const dto = new DeletedJobDTO();
    expect(dto.jobName).toBe('');
    expect(dto.cronExpression).toBe('');
    expect(dto.url).toBe('');
    expect(dto.version).toBeUndefined();
    expect(dto.deletedAt).toBe('');
    expect(dto.isRestoring).toBe(false);
  });

  it('should create an instance with provided data', () => {
    const data = {
      jobName: 'TestJob',
      cronExpression: '0 0 * * *',
      url: 'http://example.com',
      version: 2,
      deletedAt: '2024-06-01T00:00:00Z',
      isRestoring: true // should be ignored
    };
    const dto = new DeletedJobDTO(data);
    expect(dto.jobName).toBe('TestJob');
    expect(dto.cronExpression).toBe('0 0 * * *');
    expect(dto.url).toBe('http://example.com');
    expect(dto.version).toBe(2);
    expect(dto.deletedAt).toBe('2024-06-01T00:00:00Z');
    expect(dto.isRestoring).toBe(false); // always false in constructor
  });
});
