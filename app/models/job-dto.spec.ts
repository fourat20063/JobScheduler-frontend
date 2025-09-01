import { JobDTO } from './job-dto';

describe('JobDTO', () => {
  it('should create an instance', () => {
    expect(new JobDTO()).toBeTruthy();
  });

  it('should create an instance with default values', () => {
    const dto = new JobDTO();
    expect(dto.jobName).toBe('');
    expect(dto.cronExpression).toBe('');
    expect(dto.url).toBe('');
    expect(dto.version).toBe(0);
  });

  it('should create an instance from another JobDTO', () => {
    const original = new JobDTO();
    original.jobName = 'Job1';
    original.cronExpression = '0 0 * * *';
    original.url = 'http://example.com';
    original.version = 3;
    const copy = new JobDTO(original);
    expect(copy.jobName).toBe('Job1');
    expect(copy.cronExpression).toBe('0 0 * * *');
    expect(copy.url).toBe('http://example.com');
    expect(copy.version).toBe(3);
  });

  it('should create an instance with withVersion static method', () => {
    const dto = JobDTO.withVersion('Job2', '1 1 * * *', 'http://test.com', 7);
    expect(dto.jobName).toBe('Job2');
    expect(dto.cronExpression).toBe('1 1 * * *');
    expect(dto.url).toBe('http://test.com');
    expect(dto.version).toBe(7);
  });
});
