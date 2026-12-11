import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { JiraCustomerRequestResponse, JiraRequestFieldValue } from '../schemas/jira';

/**
 * Convierte el valor de un input `datetime-local` (`YYYY-MM-DDTHH:mm`) a una fecha ISO-8601
 * con desplazamiento horario compatible con `java.time.OffsetDateTime`.
 */
export function toOffsetDateTimeIso(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.valueOf())) {
    return null;
  }

  const pad = (n: number) => String(n).padStart(2, '0');
  const offsetMinutes = -parsed.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absOffset = Math.abs(offsetMinutes);
  const offsetHours = pad(Math.floor(absOffset / 60));
  const offsetMins = pad(absOffset % 60);

  return (
    `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}` +
    `T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}:${pad(parsed.getSeconds())}` +
    `${sign}${offsetHours}:${offsetMins}`
  );
}

/**
 * Validador que exige al menos un carácter no vacío tras aplicar `trim()`.
 */
export function nonBlankValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (typeof value !== 'string' || value.trim().length === 0) {
    return { required: true };
  }
  return null;
}

/**
 * Validador cruzado de formulario para asegurar que la fecha de fin no sea anterior a la de inicio.
 */
export function dateRangeValidator(startKey: string, endKey: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const startVal = group.get(startKey)?.value as string | null | undefined;
    const endVal = group.get(endKey)?.value as string | null | undefined;

    if (!startVal || !endVal) {
      return null;
    }

    const startDate = new Date(startVal);
    const endDate = new Date(endVal);
    if (Number.isNaN(startDate.valueOf()) || Number.isNaN(endDate.valueOf())) {
      return null;
    }

    return endDate.getTime() < startDate.getTime() ? { dateRangeInvalid: true } : null;
  };
}

/**
 * Extrae un mensaje legible desde respuestas de error del backend / JiraExceptionHandler.
 */
export function extractJiraErrorMessage(
  err: unknown,
  fallback = 'No se pudo procesar la solicitud en Jira.'
): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'No se pudo conectar con el servidor. Verifica que el backend esté activo.';
    }
    if (err.status === 401) {
      return 'Tu sesión ha expirado. Inicia sesión nuevamente.';
    }
    if (err.status === 403) {
      return 'No tienes permisos para enviar solicitudes a Jira (requiere rol ADMIN o CASHIER).';
    }

    const body = err.error;
    if (typeof body === 'string' && body.trim()) {
      return body.trim();
    }
    if (body && typeof body === 'object') {
      const apiMsg = (body as Record<string, unknown>)['message'];
      if (typeof apiMsg === 'string' && apiMsg.trim()) {
        return apiMsg.trim();
      }
      const errors = (body as Record<string, unknown>)['errors'];
      if (errors && typeof errors === 'object') {
        const firstMsg = Object.values(errors as Record<string, unknown>).find(
          (val): val is string => typeof val === 'string' && val.trim().length > 0
        );
        if (firstMsg) {
          return firstMsg;
        }
      }
    }
  }
  return fallback;
}

export function getRequestTypeLabel(requestTypeId?: string | null): string {
  switch (requestTypeId) {
    case '19':
      return 'Incidencia';
    case '20':
      return 'Solicitud de Cambio';
    case '23':
      return 'Caída del Sistema';
    default:
      return requestTypeId ? `Tipo ${requestTypeId}` : 'Solicitud';
  }
}

export function getStatusBadgeVariant(
  statusCategory?: string | null
): 'success' | 'danger' | 'neutral' | 'warning' {
  switch (statusCategory?.toUpperCase()) {
    case 'DONE':
      return 'success';
    case 'INDETERMINATE':
      return 'warning';
    case 'NEW':
      return 'neutral';
    default:
      return 'neutral';
  }
}

export function getTicketPortalUrl(ticket: JiraCustomerRequestResponse | null | undefined): string | null {
  if (!ticket) {
    return null;
  }
  return ticket._links?.['web'] ?? ticket.links?.['web'] ?? null;
}

export function getTicketSummary(ticket: JiraCustomerRequestResponse | null | undefined): string {
  const fields = ticket?.requestFieldValues;
  if (!fields || fields.length === 0) {
    return 'Sin resumen';
  }
  const summaryField = fields.find((field) => field.fieldId === 'summary');
  if (!summaryField) {
    return 'Sin resumen';
  }
  return formatJiraFieldValue(summaryField);
}

export function formatJiraFieldValue(field: JiraRequestFieldValue): string {
  const raw = field.renderedValue ?? field.value;
  if (raw === null || raw === undefined) {
    return '-';
  }
  if (typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean') {
    return String(raw);
  }
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (item && typeof item === 'object') {
          const record = item as Record<string, unknown>;
          return String(record['label'] ?? record['value'] ?? record['filename'] ?? JSON.stringify(item));
        }
        return String(item);
      })
      .join(', ');
  }
  if (typeof raw === 'object') {
    const record = raw as Record<string, unknown>;
    if (typeof record['value'] === 'string') {
      return record['value'];
    }
    if (typeof record['label'] === 'string') {
      return record['label'];
    }
    if (typeof record['friendly'] === 'string') {
      return record['friendly'];
    }
    return JSON.stringify(raw);
  }
  return String(raw);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
