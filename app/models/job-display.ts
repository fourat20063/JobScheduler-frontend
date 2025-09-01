import { JobDTO } from "./job-dto";

export class JobDisplay {
  jobDTO: JobDTO;
  zoneId: string;
  nextRun: string; // ZonedDateTime will be received as string

  constructor(jobDisplay?: JobDisplay) {
    this.jobDTO = jobDisplay?.jobDTO ? new JobDTO(jobDisplay.jobDTO) : new JobDTO();
    this.zoneId = jobDisplay?.zoneId || '';
    this.nextRun = jobDisplay?.nextRun || '';
  }
}
