import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { JiraSupportHubPage } from './jira-support-hub';

describe('JiraSupportHubPage', () => {
  let component: JiraSupportHubPage;
  let fixture: ComponentFixture<JiraSupportHubPage>;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://100.59.206.24:8081/api/jira/requests';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JiraSupportHubPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(JiraSupportHubPage);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    httpMock.match(`${baseUrl}/options`).forEach((req) =>
      req.flush({
        serviceDeskId: '2',
        requestTypes: { incident: '19', change: '20', continuity: '23' },
        modulosAfectados: [],
        urgencias: [],
        impactos: [],
        prioridadesCambio: [],
        razonesCambio: [],
      })
    );

    const listReq = httpMock.expectOne(`${baseUrl}?start=0&limit=15`);
    listReq.flush({
      size: 1,
      start: 0,
      limit: 15,
      isLastPage: true,
      values: [
        {
          issueId: '10100',
          issueKey: 'HBS-10',
          requestTypeId: '19',
          serviceDeskId: '2',
          requestFieldValues: [{ fieldId: 'summary', value: 'Error en caja' }],
          currentStatus: { status: 'Waiting for support', statusCategory: 'NEW' },
        },
      ],
    });
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debería cargar y renderizar el listado de tickets', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('HBS-10');
    expect(fixture.nativeElement.textContent).toContain('Error en caja');
  });
});
