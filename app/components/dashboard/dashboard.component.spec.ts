import {
  ComponentFixture,
  TestBed,
  waitForAsync,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { DashboardService } from '../../services/dashboard.service';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let dashboardServiceSpy: jasmine.SpyObj<DashboardService>;
  let matDialogSpy: jasmine.SpyObj<MatDialog>;

  beforeEach(waitForAsync(() => {
    const dashboardSpy = jasmine.createSpyObj('DashboardService', [
      'getTotalJobs',
      'getCountStateJobs',
      'getJobHistoryDashboard',
      'getLastJobsHistory',
    ]);
    const dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
    // Add missing openDialogs property
    dialogSpy.openDialogs = [];

    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        { provide: DashboardService, useValue: dashboardSpy },
        { provide: MatDialog, useValue: dialogSpy },
      ],
    }).compileComponents();

    dashboardServiceSpy = TestBed.inject(
      DashboardService
    ) as jasmine.SpyObj<DashboardService>;
    matDialogSpy = TestBed.inject(MatDialog) as jasmine.SpyObj<MatDialog>;
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;

    // Default mocks
    dashboardServiceSpy.getTotalJobs.and.returnValue(of(10));
    dashboardServiceSpy.getCountStateJobs.and.callFake((state: string) => {
      if (state === 'SUCCEEDED') return of(7);
      if (state === 'FAILED') return of(3);
      return of(0);
    });
    dashboardServiceSpy.getJobHistoryDashboard.and.returnValue(
      of({
        dayNum1Succ: 1,
        dayNum1Failed: 0,
        dayNum2Succ: 1,
        dayNum2Failed: 1,
        dayNum3Succ: 0,
        dayNum3Failed: 2,
        dayNum4Succ: 2,
        dayNum4Failed: 0,
        dayNum5Succ: 0,
        dayNum5Failed: 0,
        dayNum6Succ: 3,
        dayNum6Failed: 0,
        dayNum7Succ: 0,
        dayNum7Failed: 0,
      })
    );
    dashboardServiceSpy.getLastJobsHistory.and.returnValue(of([]));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should fetch dashboard data and update fields', fakeAsync(() => {
    component.ngOnInit();
    tick();

    expect(component.totalJobs).toBe(10);
    expect(component.succeededJobs).toBe(7);
    expect(component.failedJobs).toBe(3);
    expect(component.jobExecutionStats).toBeDefined();
    expect(component.lastExecutions).toEqual([]);
    expect(component.loading).toBeFalse();
  }));

  it('should prepare bar chart data correctly', () => {
    component.jobExecutionStats = {
      dayNum1Succ: 2,
      dayNum1Failed: 1,
      dayNum2Succ: 3,
      dayNum2Failed: 0,
      dayNum3Succ: 0,
      dayNum3Failed: 2,
      dayNum4Succ: 4,
      dayNum4Failed: 1,
      dayNum5Succ: 1,
      dayNum5Failed: 1,
      dayNum6Succ: 0,
      dayNum6Failed: 0,
      dayNum7Succ: 5,
      dayNum7Failed: 3,
    };
    component.prepareBarChartData();

    expect(component.barChartData.datasets.length).toBe(2);
    expect(component.barChartData.labels?.length).toBe(7);

    const successData = component.barChartData.datasets[0].data as number[];
    expect(successData[0]).toBe(2);
    const failedData = component.barChartData.datasets[1].data as number[];
    expect(failedData[0]).toBe(1);
  });

  it('should return true if there is chart data', () => {
    component.jobExecutionStats = {
      dayNum1Succ: 0,
      dayNum1Failed: 0,
      dayNum2Succ: 0,
      dayNum2Failed: 1, // some data here
      dayNum3Succ: 0,
      dayNum3Failed: 0,
      dayNum4Succ: 0,
      dayNum4Failed: 0,
      dayNum5Succ: 0,
      dayNum5Failed: 0,
      dayNum6Succ: 0,
      dayNum6Failed: 0,
      dayNum7Succ: 0,
      dayNum7Failed: 0,
    };
    expect(component.hasChartData()).toBeTrue();
  });

  it('should return false if no chart data', () => {
    component.jobExecutionStats = {
      dayNum1Succ: 0,
      dayNum1Failed: 0,
      dayNum2Succ: 0,
      dayNum2Failed: 0,
      dayNum3Succ: 0,
      dayNum3Failed: 0,
      dayNum4Succ: 0,
      dayNum4Failed: 0,
      dayNum5Succ: 0,
      dayNum5Failed: 0,
      dayNum6Succ: 0,
      dayNum6Failed: 0,
      dayNum7Succ: 0,
      dayNum7Failed: 0,
    };
    expect(component.hasChartData()).toBeFalse();
  });

  it('should have showJobDetails method', () => {
    expect(typeof component.showJobDetails).toBe('function');
  });
});
