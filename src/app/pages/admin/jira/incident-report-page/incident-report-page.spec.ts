import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IncidentReportPage } from './incident-report-page';

describe('IncidentReportPage', () => {
  let component: IncidentReportPage;
  let fixture: ComponentFixture<IncidentReportPage>;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://100.59.206.24:8081/api/jira/requests';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidentReportPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(IncidentReportPage);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    const optionsReq = httpMock.match(`${baseUrl}/options`);
    optionsReq.forEach((req) =>
      req.flush({
        serviceDeskId: '2',
        requestTypes: { incident: '19', change: '20', continuity: '23' },
        modulosAfectados: [{ code: 'PAGOS', id: '10036', label: 'Pagos' }],
        urgencias: [{ code: 'HIGH', id: '10021', label: 'High' }],
        impactos: [{ code: 'MODERATE', id: '10002', label: 'Moderate / Limited' }],
        prioridadesCambio: [],
        razonesCambio: [],
      })
    );
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debería crearse con el formulario inválido por defecto', () => {
    expect(component).toBeTruthy();
    expect((component as any).form.invalid).toBeTrue();
  });

  it('debería enviar el formulario de incidencia y mostrar el ticket creado', () => {
    (component as any).form.patchValue({
      summary: 'Error al registrar pago',
      description: '1. Ir a pagos\n2. Confirmar',
      moduloAfectado: '10036',
      urgencia: '10021',
      impacto: '10002',
    });

    component.onSubmit();

    const postReq = httpMock.expectOne(`${baseUrl}/incident`);
    expect(postReq.request.method).toBe('POST');
    expect(postReq.request.body).toEqual({
      summary: 'Error al registrar pago',
      description: '1. Ir a pagos\n2. Confirmar',
      moduloAfectado: '10036',
      urgencia: '10021',
      impacto: '10002',
      raiseOnBehalfOf: null,
    });

    postReq.flush({
      issueId: '10100',
      issueKey: 'HBS-10',
      requestTypeId: '19',
      serviceDeskId: '2',
      currentStatus: { status: 'Waiting for support', statusCategory: 'NEW' },
    });

    fixture.detectChanges();
    expect((component as any).createdTicket()?.issueKey).toBe('HBS-10');
    expect(fixture.nativeElement.textContent).toContain('HBS-10');
  });
});
