export class DeletedJobDTO {
    jobName: string = '';
    cronExpression: string = '';
    url: string = '';
    version: number;
    deletedAt: string = '';
    isRestoring: boolean = false;

    constructor(data: any = {}) {
        this.jobName = data.jobName || '';
        this.cronExpression = data.cronExpression || '';
        this.url = data.url || '';
        this.version = data.version;
        this.deletedAt = data.deletedAt || '';
        this.isRestoring = false;
    }
} 