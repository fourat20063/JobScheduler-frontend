import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { of } from 'rxjs';
import { JobHistoryComponent } from './job-history.component';
import { HistoryService } from '../../services/history.service';
import { JobHistory } from '../../models/job-history';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('JobHistoryComponent', () => {
  let component: JobHistoryComponent;
  let fixture: ComponentFixture<JobHistoryComponent>;
  let historyServiceMock: any;
  let dialogMock: any;

  const mockJobHistory: JobHistory[] = [
    new JobHistory('1', 'manual', 'JobA', '2025-06-20T10:00:00Z', 'SUCCEEDED'),
    new JobHistory('2', 'cron', 'JobB', '2025-06-21T11:00:00Z', 'FAILED'),
    new JobHistory(
      '3',
      'manual',
      'AnotherJob',
      '2025-06-22T12:00:00Z',
      'SUCCEEDED'
    ),
  ];

  beforeEach(async () => {
    historyServiceMock = {
      getAllJobsHistory: jasmine
        .createSpy('getAllJobsHistory')
        .and.returnValue(of(mockJobHistory)),
      getJobsHistoryByState: jasmine
        .createSpy('getJobsHistoryByState')
        .and.callFake((state: string) => {
          return of(mockJobHistory.filter((j) => j.state === state));
        }),
    };

    dialogMock = {
      open: jasmine.createSpy('open').and.returnValue({
        afterClosed: () => of(null),
      }),
      openDialogs: [],
    };

    await TestBed.configureTestingModule({
      imports: [JobHistoryComponent, BrowserAnimationsModule],
      providers: [
        { provide: HistoryService, useValue: historyServiceMock },
        { provide: MatDialog, useValue: dialogMock },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: { get: (_key: string) => null } },
            params: of({}),
            queryParams: of({}),
          },
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(JobHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create component and load all job history', () => {
    expect(component).toBeTruthy();
    expect(historyServiceMock.getAllJobsHistory).toHaveBeenCalled();
    expect(component.jobHistoryList.length).toBe(3);
    expect(component.filteredJobHistoryList.length).toBe(3);
  });

  it('should filter job history by state and search term', fakeAsync(() => {
    component.selectedState = 'SUCCEEDED';
    component.searchTerm = 'JobA';

    component.applyFilters();
    tick(); // simulate async

    expect(historyServiceMock.getJobsHistoryByState).toHaveBeenCalledWith(
      'SUCCEEDED'
    );
    expect(component.filteredJobHistoryList.length).toBe(1);
    expect(component.filteredJobHistoryList[0].jobName).toBe('JobA');
  }));

  it('should apply search filter without state', () => {
    component.selectedState = '';
    component.searchTerm = 'Job';

    component.jobHistoryList = mockJobHistory;
    component.applyFilters();

    expect(component.filteredJobHistoryList.length).toBe(3);
    // 'JobA' and 'JobB' include 'Job'
  });

  it('should have showJobDetails method', () => {
    expect(typeof component.showJobDetails).toBe('function');
  });

  it('should clear filters', () => {
    component.searchTerm = 'test';
    component.selectedState = 'FAILED';

    component.clearFilters();

    expect(component.searchTerm).toBe('');
    expect(component.selectedState).toBe('');
  });

  it('should return correct paginated data', () => {
    component.filteredJobHistoryList = [...Array(25).keys()].map(
      (i) =>
        new JobHistory(
          i.toString(),
          'manual',
          `Job${i}`,
          '2025-06-20T10:00:00Z',
          'SUCCEEDED'
        )
    );
    component.pageSize = 10;
    component.currentPage = 2;

    const pageData = component.getPaginatedData();
    expect(pageData.length).toBe(10);
    expect(pageData[0].jobName).toBe('Job10');
  });

  it('should navigate to valid page', () => {
    component.totalItems = 25;
    component.pageSize = 10;

    component.goToPage(2);
    expect(component.currentPage).toBe(2);

    component.goToPage(0); // invalid
    expect(component.currentPage).toBe(2);

    component.goToPage(100); // invalid
    expect(component.currentPage).toBe(2);
  });

  it('should return correct page numbers', () => {
    component.totalItems = 25;
    component.pageSize = 10;
    const pages = component.getPages();
    expect(pages).toEqual([1, 2, 3]);
  });
});
