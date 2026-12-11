import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  AvailabilityRequestDTO,
  ChangeRequestDTO,
  IncidentRequestDTO,
  JiraCatalogOptionsResponse,
  JiraCustomerRequestPageResponse,
  JiraCustomerRequestResponse,
} from '../../schemas/jira';
import { JiraService } from './jira.service';

describe('JiraService', () => {
  let service: JiraService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://100.59.206.24:8081/api/jira/requests';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), JiraService],
    });
    service = TestBed.inject(JiraService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debería obtener las opciones del catálogo desde /options', () => {
    const mockCatalog: JiraCatalogOptionsResponse = {
      serviceDeskId: '2',
      requestTypes: { incident: '19', change: '20', continuity: '23' },
      modulosAfectados: [{ code: 'PAGOS', id: '10036', label: 'Pagos' }],
      urgencias: [{ code: 'HIGH', id: '10021', label: 'High' }],
      impactos: [{ code: 'MODERATE', id: '10002', label: 'Moderate / Limited' }],
      prioridadesCambio: [{ code: 'NORMAL', id: '10005', label: 'Normal' }],
      razonesCambio: [{ code: 'REPAIR', id: '10011', label: 'Repair' }],
    };

    service.getCatalogOptions().subscribe((res) => {
      expect(res).toEqual(mockCatalog);
    });

    const req = httpMock.expectOne(`${baseUrl}/options`);
    expect(req.request.method).toBe('GET');
    req.flush(mockCatalog);
  });

  it('debería crear una incidencia JSON cuando no hay archivos adjuntos', () => {
    const payload: IncidentRequestDTO = {
      summary: 'Error en caja',
      description: 'No cierra sesión de cajero',
      moduloAfectado: '10039',
      urgencia: '10021',
      impacto: '10002',
    };
    const mockResp: JiraCustomerRequestResponse = {
      issueId: '10100',
      issueKey: 'HBS-10',
      requestTypeId: '19',
      serviceDeskId: '2',
    };

    service.createIncident(payload).subscribe((res) => {
      expect(res.issueKey).toBe('HBS-10');
      expect(res.requestTypeId).toBe('19');
    });

    const req = httpMock.expectOne(`${baseUrl}/incident`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockResp);
  });

  it('debería crear una incidencia multipart cuando hay archivos adjuntos', () => {
    const payload: IncidentRequestDTO = {
      summary: 'Error con captura',
      description: 'Ver adjunto',
      moduloAfectado: '10036',
      urgencia: '10020',
      impacto: '10000',
    };
    const file = new File(['img-bytes'], 'error.png', { type: 'image/png' });
    const mockResp: JiraCustomerRequestResponse = {
      issueId: '10105',
      issueKey: 'HBS-15',
      requestTypeId: '19',
      serviceDeskId: '2',
    };

    service.createIncident(payload, [file]).subscribe((res) => {
      expect(res.issueKey).toBe('HBS-15');
    });

    const req = httpMock.expectOne(`${baseUrl}/incident/multipart`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body instanceof FormData).toBeTrue();
    const formData = req.request.body as FormData;
    expect(formData.get('data')).toBeTruthy();
    expect(formData.getAll('files').length).toBe(1);
    req.flush(mockResp);
  });

  it('debería crear una solicitud de cambio JSON cuando no hay archivos', () => {
    const payload: ChangeRequestDTO = {
      summary: 'Actualizar pasarela',
      moduloAfectado: '10036',
      prioridadCambio: '10005',
      impacto: '10002',
      urgencia: '10022',
      razonCambio: '10012',
      planImplementacion: 'Despliegue controlado',
      planPruebas: 'Pruebas unitarias e integración',
      fechaInicioDesarrollo: '2026-12-10T09:00:00-05:00',
      fechaFinDesarrollo: '2026-12-12T18:00:00-05:00',
    };

    service.createChange(payload).subscribe((res) => {
      expect(res.issueKey).toBe('HBS-20');
    });

    const req = httpMock.expectOne(`${baseUrl}/change`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ issueId: '10200', issueKey: 'HBS-20', requestTypeId: '20', serviceDeskId: '2' });
  });

  it('debería crear una solicitud de cambio multipart cuando incluye archivos', () => {
    const payload: ChangeRequestDTO = {
      summary: 'Cambio con especificación',
      moduloAfectado: '10037',
      prioridadCambio: '10006',
      impacto: '10001',
      urgencia: '10021',
      razonCambio: '10014',
    };
    const file = new File(['pdf-bytes'], 'spec.pdf', { type: 'application/pdf' });

    service.createChange(payload, [file]).subscribe((res) => {
      expect(res.issueKey).toBe('HBS-21');
    });

    const req = httpMock.expectOne(`${baseUrl}/change/multipart`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body instanceof FormData).toBeTrue();
    req.flush({ issueId: '10201', issueKey: 'HBS-21', requestTypeId: '20', serviceDeskId: '2' });
  });

  it('debería crear un reporte de caída de sistema en /availability', () => {
    const payload: AvailabilityRequestDTO = {
      summary: 'Caída total de la plataforma',
      moduloAfectado: null,
      urgencia: '10020',
      impacto: '10000',
    };

    service.createAvailability(payload).subscribe((res) => {
      expect(res.issueKey).toBe('HBS-23');
    });

    const req = httpMock.expectOne(`${baseUrl}/availability`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ issueId: '10300', issueKey: 'HBS-23', requestTypeId: '23', serviceDeskId: '2' });
  });

  it('debería listar solicitudes y consultar por clave', () => {
    const page: JiraCustomerRequestPageResponse = {
      size: 1,
      start: 0,
      limit: 25,
      isLastPage: true,
      values: [{ issueId: '10100', issueKey: 'HBS-10', requestTypeId: '19', serviceDeskId: '2' }],
    };

    service.listRequests(0, 25).subscribe((res) => {
      expect(res.values.length).toBe(1);
    });

    const listReq = httpMock.expectOne(`${baseUrl}?start=0&limit=25`);
    expect(listReq.request.method).toBe('GET');
    listReq.flush(page);

    service.getRequestByKey('HBS-10').subscribe((res) => {
      expect(res.issueKey).toBe('HBS-10');
    });

    const detailReq = httpMock.expectOne(`${baseUrl}/HBS-10`);
    expect(detailReq.request.method).toBe('GET');
    detailReq.flush(page.values[0]);
  });
});
