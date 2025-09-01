

export class JobDTO {
    jobName: string;
  cronExpression: string;
  url: string;
    version: number;

    constructor(jobDTO?: JobDTO) {
  this.jobName = jobDTO?.jobName || '';
  this.cronExpression = jobDTO?.cronExpression || '';
  this.url = jobDTO?.url || '';
        this.version = jobDTO?.version || 0;
    }

    static withVersion(jobName: string, cronExpression: string, url: string, version: number): JobDTO {
        const jobDTO = new JobDTO();
        jobDTO.jobName = jobName;
        jobDTO.cronExpression = cronExpression;
        jobDTO.url = url;
        jobDTO.version = version;
        return jobDTO;
}
}