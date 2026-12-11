import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ChangeRequestPage } from './change-request-page';

describe('ChangeRequestPage', () => {
  let component: ChangeRequestPage;
  let fixture: ComponentFixture<ChangeRequestPage>;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://100.59.206.24:8081/api/jira/requests';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChangeRequestPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ChangeRequestPage);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    const optionsReq = httpMock.match(`${baseUrl}/options`);
    optionsReq.forEach((req) =>
      req.flush({
        serviceDeskId: '2',
        requestTypes: { incident: '19', change: '20', continuity: '23' },
        modulosAfectados: [{ code: 'RESERVACIONES', id: '10037', label: 'Reservaciones' }],
        urgencias: [{ code: 'MEDIUM', id: '10022', label: 'Medium' }],
        impactos: [{ code: 'MODERATE', id: '10002', label: 'Moderate / Limited' }],
        prioridadesCambio: [{ code: 'NORMAL', id: '10005', label: 'Normal' }],
        razonesCambio: [{ code: 'UPGRADE', id: '10012', label: 'Upgrade' }],
      })
    );
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debería validar que fechaFinDesarrollo no sea anterior a fechaInicioDesarrollo', () => {
    (component as any).form.patchValue({
      summary: 'Mejorar calendario',
      moduloAfectado: '10037',
      prioridadCambio: '10005',
      impacto: '10002',
      urgencia: '10022',
      razonCambio: '10012',
      fechaInicioDesarrollo: '2026-12-15T10:00',
      fechaFinDesarrollo: '2026-12-14T10:00',
    });

    expect((component as any).form.hasError('dateRangeInvalid')).toBeTrue();
    component.onSubmit();
    httpMock.expectNone(`${baseUrl}/change`);
  });

  it('debería enviar una solicitud de cambio válida con fechas en formato ISO-8601', () => {
    (component as any).form.patchValue({
      summary: 'Mejorar calendario',
      moduloAfectado: '10037',
      prioridadCambio: '10005',
      impacto: '10002',
      urgencia: '10022',
      razonCambio: '10012',
      planImplementacion: 'Actualizar componente',
      planPruebas: 'Correr ng test',
      fechaInicioDesarrollo: '2026-12-15T10:00',
      fechaFinDesarrollo: '2026-12-16T18:00',
    });

    component.onSubmit();

    const postReq = httpMock.expectOne(`${baseUrl}/change`);
    expect(postReq.request.method).toBe('POST');
    expect(postReq.request.body.summary).toBe('Mejorar calendario');
    expect(postReq.request.body.fechaInicioDesarrollo).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/
    );
    expect(postReq.request.body.fechaFinDesarrollo).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/
    );

    postReq.flush({
      issueId: '10200',
      issueKey: 'HBS-20',
      requestTypeId: '20',
      serviceDeskId: '2',
    });

    expect((component as any).createdTicket()?.issueKey).toBe('HBS-20');
  });
});
