import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AvailabilityReportPage } from './availability-report-page';

describe('AvailabilityReportPage', () => {
  let component: AvailabilityReportPage;
  let fixture: ComponentFixture<AvailabilityReportPage>;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://100.59.206.24:8081/api/jira/requests';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvailabilityReportPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AvailabilityReportPage);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    const optionsReq = httpMock.match(`${baseUrl}/options`);
    optionsReq.forEach((req) =>
      req.flush({
        serviceDeskId: '2',
        requestTypes: { incident: '19', change: '20', continuity: '23' },
        modulosAfectados: [{ code: 'CANCHAS', id: '10040', label: 'Canchas' }],
        urgencias: [{ code: 'CRITICAL', id: '10020', label: 'Critical' }],
        impactos: [{ code: 'EXTENSIVE', id: '10000', label: 'Extensive / Widespread' }],
        prioridadesCambio: [],
        razonesCambio: [],
      })
    );
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debería permitir enviar una caída total sin seleccionar módulo afectado', () => {
    (component as any).form.patchValue({
      summary: 'Caída total del servidor',
      moduloAfectado: '',
      urgencia: '10020',
      impacto: '10000',
    });

    component.onSubmit();

    const postReq = httpMock.expectOne(`${baseUrl}/availability`);
    expect(postReq.request.method).toBe('POST');
    expect(postReq.request.body).toEqual({
      summary: 'Caída total del servidor',
      moduloAfectado: null,
      urgencia: '10020',
      impacto: '10000',
      raiseOnBehalfOf: null,
    });

    postReq.flush({
      issueId: '10300',
      issueKey: 'HBS-23',
      requestTypeId: '23',
      serviceDeskId: '2',
    });

    expect((component as any).createdTicket()?.issueKey).toBe('HBS-23');
  });
});
