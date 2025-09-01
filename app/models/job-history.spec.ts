import { JobHistory } from './job-history';

describe('JobHistory', () => {
  it('should create an instance with all properties', () => {
    const job = new JobHistory(
      '1',
      'CRON',
      'TestJob',
      '2024-06-01T12:00:00Z',
      'SUCCEEDED',
      'No error',
      'Stack trace here'
    );
    expect(job.id).toBe('1');
    expect(job.triggerType).toBe('CRON');
    expect(job.jobName).toBe('TestJob');
    expect(job.runnedAt).toBe('2024-06-01T12:00:00Z');
    expect(job.state).toBe('SUCCEEDED');
    expect(job.exceptionMessage).toBe('No error');
    expect(job.stackTrace).toBe('Stack trace here');
  });

  it('should return true for isSuccess when state is SUCCEEDED', () => {
    const job = new JobHistory('1', 'CRON', 'TestJob', '2024-06-01T12:00:00Z', 'SUCCEEDED');
    expect(job.isSuccess()).toBeTrue();
  });

  it('should return false for isSuccess when state is FAILED', () => {
    const job = new JobHistory('1', 'CRON', 'TestJob', '2024-06-01T12:00:00Z', 'FAILED');
    expect(job.isSuccess()).toBeFalse();
  });

  it('should format the runnedAt date correctly', () => {
    const dateStr = '2024-06-01T12:00:00Z';
    const job = new JobHistory('1', 'CRON', 'TestJob', dateStr, 'SUCCEEDED');
    const formatted = job.getFormattedDate();
    expect(typeof formatted).toBe('string');
    // Optionally, check for a substring of the expected date
    expect(formatted).toContain('2024');
  });
});
