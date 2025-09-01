import { JobDisplay } from './job-display';
import { JobDTO } from './job-dto';

describe('JobDisplay', () => {
  it('should create an instance', () => {
    expect(new JobDisplay()).toBeTruthy();
  });

  it('should create an instance with default values', () => {
    const display = new JobDisplay();
    expect(display.jobDTO).toBeTruthy();
    expect(display.jobDTO).toEqual(jasmine.any(JobDTO));
    expect(display.jobDTO.jobName).toBe('');
    expect(display.jobDTO.cronExpression).toBe('');
    expect(display.jobDTO.url).toBe('');
    expect(display.jobDTO.version).toBe(0);
    expect(display.zoneId).toBe('');
    expect(display.nextRun).toBe('');
  });

  it('should create an instance with provided data', () => {
    const jobDTO = new JobDTO({ jobName: 'Test', cronExpression: '* * * * *', url: 'http://test', version: 5 });
    const data = {
      jobDTO,
      zoneId: 'UTC',
      nextRun: '2024-06-01T12:00:00Z'
    } as JobDisplay;
    const display = new JobDisplay(data);
    expect(display.jobDTO).toEqual(jasmine.any(JobDTO));
    expect(display.jobDTO.jobName).toBe('Test');
    expect(display.jobDTO.cronExpression).toBe('* * * * *');
    expect(display.jobDTO.url).toBe('http://test');
    expect(display.jobDTO.version).toBe(5);
    expect(display.zoneId).toBe('UTC');
    expect(display.nextRun).toBe('2024-06-01T12:00:00Z');
  });
});
