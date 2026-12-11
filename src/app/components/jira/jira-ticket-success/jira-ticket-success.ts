import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { JiraCustomerRequestResponse } from '../../../schemas/jira';
import {
  getRequestTypeLabel,
  getStatusBadgeVariant,
  getTicketPortalUrl,
} from '../../../utils/jira-utils';
import { Badge } from '../../badge/badge';
import { Button } from '../../button/button';

@Component({
  selector: 'app-jira-ticket-success',
  standalone: true,
  imports: [RouterLink, Badge, Button],
  template: `
    @if (ticket(); as created) {
      <div class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 shadow-sm space-y-4">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div class="flex items-start gap-3">
            <div
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"
            >
              <i class="ph ph-check-circle text-2xl"></i>
            </div>
            <div>
              <h2 class="text-lg font-bold text-gray-900">
                Solicitud registrada en Jira: {{ created.issueKey }}
              </h2>
              <p class="text-sm text-gray-600 mt-0.5">
                Tipo: <span class="font-medium text-gray-800">{{ typeLabel() }}</span>
                @if (created.issueId) {
                  <span> · ID interno: {{ created.issueId }}</span>
                }
              </p>
            </div>
          </div>

          @if (created.currentStatus?.status) {
            <app-badge
              [label]="created.currentStatus?.status ?? 'Registrado'"
              [variant]="statusVariant()"
            ></app-badge>
          }
        </div>

        <div class="flex flex-wrap items-center gap-3 pt-1">
          @if (portalUrl(); as webUrl) {
            <a
              [href]="webUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hard transition-colors"
            >
              <i class="ph ph-arrow-square-out text-base"></i>
              Abrir en Portal Jira
            </a>
          }

          <a
            routerLink="/admin/soporte"
            class="inline-flex items-center gap-2 rounded-md bg-white border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <i class="ph ph-list-bullets text-base"></i>
            Ver todas las solicitudes
          </a>

          <app-button type="button" variant="neutral" (click)="createAnother.emit()">
            Registrar otra solicitud
          </app-button>
        </div>
      </div>
    }
  `,
})
export class JiraTicketSuccessComponent {
  ticket = input<JiraCustomerRequestResponse | null>(null);
  createAnother = output<void>();

  protected readonly portalUrl = computed(() => getTicketPortalUrl(this.ticket()));
  protected readonly typeLabel = computed(() => getRequestTypeLabel(this.ticket()?.requestTypeId));
  protected readonly statusVariant = computed(() =>
    getStatusBadgeVariant(this.ticket()?.currentStatus?.statusCategory)
  );
}
