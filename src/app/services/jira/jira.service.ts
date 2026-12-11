import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, of, tap } from 'rxjs';
import {
  AvailabilityRequestDTO,
  ChangeRequestDTO,
  IncidentRequestDTO,
  JIRA_FALLBACK_CATALOG,
  JiraCatalogOptionsResponse,
  JiraCustomerRequestPageResponse,
  JiraCustomerRequestResponse,
  JiraTemporaryAttachmentResponse,
} from '../../schemas/jira';

@Injectable({
  providedIn: 'root',
})
export class JiraService {
  private readonly http = inject(HttpClient);
  private readonly apiPath = 'http://100.59.206.24:8081/api/jira/requests';

  readonly catalog = signal<JiraCatalogOptionsResponse>(JIRA_FALLBACK_CATALOG);
  readonly catalogLoading = signal(false);
  readonly catalogLoadedFromApi = signal(false);
  readonly usingFallbackCatalog = signal(false);

  /**
   * Carga el catálogo de opciones desde `/api/jira/requests/options`.
   * Si falla (por ejemplo sin conexión), mantiene el catálogo de respaldo.
   */
  loadCatalogOptions(force = false): void {
    if (this.catalogLoading() || (this.catalogLoadedFromApi() && !force)) {
      return;
    }

    this.catalogLoading.set(true);
    this.getCatalogOptions()
      .pipe(
        tap((response) => {
          this.catalog.set({
            ...JIRA_FALLBACK_CATALOG,
            ...response,
            requestTypes: response.requestTypes ?? JIRA_FALLBACK_CATALOG.requestTypes,
            modulosAfectados: response.modulosAfectados?.length
              ? response.modulosAfectados
              : JIRA_FALLBACK_CATALOG.modulosAfectados,
            urgencias: response.urgencias?.length
              ? response.urgencias
              : JIRA_FALLBACK_CATALOG.urgencias,
            impactos: response.impactos?.length
              ? response.impactos
              : JIRA_FALLBACK_CATALOG.impactos,
            prioridadesCambio: response.prioridadesCambio?.length
              ? response.prioridadesCambio
              : JIRA_FALLBACK_CATALOG.prioridadesCambio,
            razonesCambio: response.razonesCambio?.length
              ? response.razonesCambio
              : JIRA_FALLBACK_CATALOG.razonesCambio,
          });
          this.catalogLoadedFromApi.set(true);
          this.usingFallbackCatalog.set(false);
        }),
        catchError(() => {
          this.usingFallbackCatalog.set(true);
          return of(JIRA_FALLBACK_CATALOG);
        }),
        finalize(() => this.catalogLoading.set(false))
      )
      .subscribe();
  }

  getCatalogOptions(): Observable<JiraCatalogOptionsResponse> {
    return this.http.get<JiraCatalogOptionsResponse>(`${this.apiPath}/options`);
  }

  getRequestTypeFields(requestTypeId: string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `${this.apiPath}/types/${encodeURIComponent(requestTypeId)}/fields`
    );
  }

  createIncident(
    payload: IncidentRequestDTO,
    files: File[] = []
  ): Observable<JiraCustomerRequestResponse> {
    if (files.length > 0) {
      return this.http.post<JiraCustomerRequestResponse>(
        `${this.apiPath}/incident/multipart`,
        this.buildMultipartPayload(payload, files)
      );
    }
    return this.http.post<JiraCustomerRequestResponse>(`${this.apiPath}/incident`, payload);
  }

  createChange(
    payload: ChangeRequestDTO,
    files: File[] = []
  ): Observable<JiraCustomerRequestResponse> {
    if (files.length > 0) {
      return this.http.post<JiraCustomerRequestResponse>(
        `${this.apiPath}/change/multipart`,
        this.buildMultipartPayload(payload, files)
      );
    }
    return this.http.post<JiraCustomerRequestResponse>(`${this.apiPath}/change`, payload);
  }

  createAvailability(
    payload: AvailabilityRequestDTO
  ): Observable<JiraCustomerRequestResponse> {
    return this.http.post<JiraCustomerRequestResponse>(`${this.apiPath}/availability`, payload);
  }

  uploadTemporaryAttachments(files: File[]): Observable<JiraTemporaryAttachmentResponse> {
    const formData = new FormData();
    for (const file of files) {
      formData.append('files', file, file.name);
    }
    return this.http.post<JiraTemporaryAttachmentResponse>(
      `${this.apiPath}/attachments/temporary`,
      formData
    );
  }

  attachFilesToRequest(
    issueIdOrKey: string,
    files: File[],
    comment?: string,
    isPublic = true
  ): Observable<Record<string, unknown>> {
    const formData = new FormData();
    for (const file of files) {
      formData.append('files', file, file.name);
    }
    if (comment && comment.trim().length > 0) {
      formData.append('comment', comment.trim());
    }
    const params = new HttpParams().set('isPublic', String(isPublic));

    return this.http.post<Record<string, unknown>>(
      `${this.apiPath}/${encodeURIComponent(issueIdOrKey)}/attachments`,
      formData,
      { params }
    );
  }

  listRequests(start = 0, limit = 25): Observable<JiraCustomerRequestPageResponse> {
    const params = new HttpParams()
      .set('start', String(Math.max(0, start)))
      .set('limit', String(limit));

    return this.http.get<JiraCustomerRequestPageResponse>(this.apiPath, { params });
  }

  getRequestByKey(issueIdOrKey: string): Observable<JiraCustomerRequestResponse> {
    return this.http.get<JiraCustomerRequestResponse>(
      `${this.apiPath}/${encodeURIComponent(issueIdOrKey.trim())}`
    );
  }

  private buildMultipartPayload(data: unknown, files: File[]): FormData {
    const formData = new FormData();
    formData.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));
    for (const file of files) {
      formData.append('files', file, file.name);
    }
    return formData;
  }
}
