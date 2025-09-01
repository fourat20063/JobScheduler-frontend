export class JobHistory {
  constructor(
    public id: string,
    public triggerType: string,
    public jobName: string,
    public runnedAt: string,
    public state: 'FAILED' | 'SUCCEEDED',
    public exceptionMessage?: string,
    public stackTrace?: string
  ) {}

  isSuccess(): boolean {
    return this.state === 'SUCCEEDED';
  }

  getFormattedDate(): string {
    return new Date(this.runnedAt).toLocaleString();
  }
}
