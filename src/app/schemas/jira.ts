export interface JiraOptionItem {
  code: string;
  id: string;
  label: string;
}

export interface JiraRequestTypeIds {
  incident: string;
  change: string;
  continuity: string;
}

export interface JiraCatalogOptionsResponse {
  serviceDeskId: string;
  requestTypes: JiraRequestTypeIds;
  modulosAfectados: JiraOptionItem[];
  urgencias: JiraOptionItem[];
  impactos: JiraOptionItem[];
  prioridadesCambio: JiraOptionItem[];
  razonesCambio: JiraOptionItem[];
}

export interface IncidentRequestDTO {
  summary: string;
  description: string;
  moduloAfectado: string;
  urgencia: string;
  impacto: string;
  temporaryAttachmentIds?: string[];
  raiseOnBehalfOf?: string | null;
}

export interface ChangeRequestDTO {
  summary: string;
  moduloAfectado: string;
  prioridadCambio: string;
  impacto: string;
  urgencia: string;
  razonCambio: string;
  planImplementacion?: string | null;
  planPruebas?: string | null;
  fechaInicioDesarrollo?: string | null;
  fechaFinDesarrollo?: string | null;
  temporaryAttachmentIds?: string[];
  raiseOnBehalfOf?: string | null;
}

export interface AvailabilityRequestDTO {
  summary: string;
  moduloAfectado?: string | null;
  urgencia: string;
  impacto: string;
  raiseOnBehalfOf?: string | null;
}

export interface JiraDateDTO {
  iso8601?: string;
  jira?: string;
  friendly?: string;
  epochMillis?: number;
}

export interface JiraStatusDTO {
  status?: string;
  statusCategory?: string;
  statusDate?: JiraDateDTO;
}

export interface JiraRequestFieldValue {
  fieldId: string;
  label?: string;
  value?: unknown;
  renderedValue?: unknown;
}

export interface JiraCustomerRequestResponse {
  issueId: string;
  issueKey: string;
  requestTypeId: string;
  serviceDeskId: string;
  createdDate?: JiraDateDTO | null;
  reporter?: Record<string, unknown> | null;
  requestFieldValues?: JiraRequestFieldValue[] | null;
  currentStatus?: JiraStatusDTO | null;
  _links?: Record<string, string> | null;
  links?: Record<string, string> | null;
}

export interface JiraCustomerRequestPageResponse {
  size: number;
  start: number;
  limit: number;
  isLastPage: boolean;
  values: JiraCustomerRequestResponse[];
}

export interface JiraTemporaryAttachment {
  temporaryAttachmentId: string;
  fileName: string;
}

export interface JiraTemporaryAttachmentResponse {
  temporaryAttachments: JiraTemporaryAttachment[];
}

export const JIRA_FALLBACK_CATALOG: JiraCatalogOptionsResponse = {
  serviceDeskId: '2',
  requestTypes: {
    incident: '19',
    change: '20',
    continuity: '23',
  },
  modulosAfectados: [
    { code: 'PAGOS', id: '10036', label: 'Pagos' },
    { code: 'RESERVACIONES', id: '10037', label: 'Reservaciones' },
    { code: 'CUENTAS', id: '10038', label: 'Cuentas' },
    { code: 'SESION_CAJERO', id: '10039', label: 'Sesión de Cajero' },
    { code: 'CANCHAS', id: '10040', label: 'Canchas' },
  ],
  urgencias: [
    { code: 'CRITICAL', id: '10020', label: 'Critical' },
    { code: 'HIGH', id: '10021', label: 'High' },
    { code: 'MEDIUM', id: '10022', label: 'Medium' },
    { code: 'LOW', id: '10023', label: 'Low' },
  ],
  impactos: [
    { code: 'EXTENSIVE', id: '10000', label: 'Extensive / Widespread' },
    { code: 'SIGNIFICANT', id: '10001', label: 'Significant / Large' },
    { code: 'MODERATE', id: '10002', label: 'Moderate / Limited' },
    { code: 'MINOR', id: '10003', label: 'Minor / Localized' },
  ],
  prioridadesCambio: [
    { code: 'STANDARD', id: '10004', label: 'Standard' },
    { code: 'NORMAL', id: '10005', label: 'Normal' },
    { code: 'EMERGENCY', id: '10006', label: 'Emergency' },
  ],
  razonesCambio: [
    { code: 'REPAIR', id: '10011', label: 'Repair' },
    { code: 'UPGRADE', id: '10012', label: 'Upgrade' },
    { code: 'MAINTENANCE', id: '10013', label: 'Maintenance' },
    { code: 'NEW_FUNCTIONALITY', id: '10014', label: 'New functionality' },
    { code: 'OTHER', id: '10015', label: 'Other' },
  ],
};
