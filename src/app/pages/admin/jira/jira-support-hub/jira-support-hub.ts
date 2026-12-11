import { isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Badge } from '../../../../components/badge/badge';
import { Button } from '../../../../components/button/button';
import { JiraFileUploadComponent } from '../../../../components/jira/jira-file-upload/jira-file-upload';
import { JiraNavTabsComponent } from '../../../../components/jira/jira-nav-tabs/jira-nav-tabs';
import { Modal } from '../../../../components/modal/modal';
import { AppTable } from '../../../../components/table/table';
import {
  JiraCustomerRequestPageResponse,
  JiraCustomerRequestResponse,
} from '../../../../schemas/jira';
import { JiraService } from '../../../../services/jira/jira.service';
import { ToastService } from '../../../../services/toast/toast.service';
import {
  extractJiraErrorMessage,
  formatJiraFieldValue,
  getRequestTypeLabel,
  getStatusBadgeVariant,
  getTicketPortalUrl,
  getTicketSummary,
} from '../../../../utils/jira-utils';

interface QuickFormCard {
  title: string;
  requestTypeId: string;
  description: string;
  route: string;
  iconClass: string;
  accentClass: string;
}

@Component({
  selector: 'app-jira-support-hub',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    JiraNavTabsComponent,
    JiraFileUploadComponent,
    AppTable,
    Badge,
    Button,
    Modal,
  ],
  templateUrl: './jira-support-hub.html',
})
export class JiraSupportHubPage implements OnInit {
  private readonly jiraService = inject(JiraService);
  private readonly toast = inject(ToastService);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('detailModal') detailModal!: Modal;

  protected readonly usingFallback = this.jiraService.usingFallbackCatalog;
  protected readonly loading = signal(false);
  protected readonly listError = signal<string | null>(null);
  protected readonly requestsPage = signal<JiraCustomerRequestPageResponse | null>(null);
  protected readonly start = signal(0);
  protected readonly limit = 15;

  protected readonly searchKey = signal('');
  protected readonly searchingKey = signal(false);

  protected readonly selectedTicket = signal<JiraCustomerRequestResponse | null>(null);
  protected readonly extraFiles = signal<File[]>([]);
  protected readonly extraComment = signal('');
  protected readonly uploadingExtra = signal(false);

  protected readonly quickCards: QuickFormCard[] = [
    {
      title: 'Reporte de Incidencias',
      requestTypeId: '19',
      description:
        'Reporta errores funcionales, pasos para replicarlos y capturas de pantalla.',
      route: '/admin/soporte/incidencia',
      iconClass: 'ph ph-bug text-primary',
      accentClass: 'border-t-4 border-t-primary',
    },
    {
      title: 'Solicitud de Cambios',
      requestTypeId: '20',
      description:
        'Solicita mejoras, mantenimiento, actualizaciones o nuevas funcionalidades con plan y fechas.',
      route: '/admin/soporte/cambio',
      iconClass: 'ph ph-git-diff text-secondary',
      accentClass: 'border-t-4 border-t-secondary text-gray-800',
    },
    {
      title: 'Reporte de Caída del Sistema',
      requestTypeId: '23',
      description:
        'Notifica interrupciones parciales por módulo o caídas totales del sistema (SLA 30 min).',
      route: '/admin/soporte/disponibilidad',
      iconClass: 'ph ph-warning-octagon text-danger',
      accentClass: 'border-t-4 border-t-danger',
    },
  ];

  protected readonly getRequestTypeLabel = getRequestTypeLabel;
  protected readonly getStatusBadgeVariant = getStatusBadgeVariant;
  protected readonly getTicketSummary = getTicketSummary;
  protected readonly getTicketPortalUrl = getTicketPortalUrl;
  protected readonly formatJiraFieldValue = formatJiraFieldValue;

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.jiraService.loadCatalogOptions();
      this.loadRequests(0);
    }
  }

  loadRequests(startOffset = this.start()): void {
    this.loading.set(true);
    this.listError.set(null);

    this.jiraService
      .listRequests(startOffset, this.limit)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (page) => {
          this.requestsPage.set(page);
          this.start.set(page.start ?? startOffset);
        },
        error: (err) => {
          this.listError.set(
            extractJiraErrorMessage(err, 'No se pudieron cargar las solicitudes de Jira.')
          );
        },
      });
  }

  lookupByKey(): void {
    const key = this.searchKey().trim();
    if (!key) {
      return;
    }

    this.searchingKey.set(true);
    this.jiraService
      .getRequestByKey(key)
      .pipe(finalize(() => this.searchingKey.set(false)))
      .subscribe({
        next: (ticket) => {
          this.openDetail(ticket);
        },
        error: (err) => {
          const msg = extractJiraErrorMessage(err, `No se encontró la solicitud "${key}".`);
          this.toast.error('Búsqueda en Jira', msg);
        },
      });
  }

  openDetail(ticket: JiraCustomerRequestResponse): void {
    this.selectedTicket.set(ticket);
    this.extraFiles.set([]);
    this.extraComment.set('');
    this.detailModal.open();

    // Refrescar detalle completo desde el backend
    if (ticket.issueKey) {
      this.jiraService.getRequestByKey(ticket.issueKey).subscribe({
        next: (full) => this.selectedTicket.set(full),
        error: () => { },
      });
    }
  }

  attachExtraFiles(): void {
    const ticket = this.selectedTicket();
    const files = this.extraFiles();
    if (!ticket || files.length === 0) {
      return;
    }

    this.uploadingExtra.set(true);
    this.jiraService
      .attachFilesToRequest(ticket.issueKey, files, this.extraComment())
      .pipe(finalize(() => this.uploadingExtra.set(false)))
      .subscribe({
        next: () => {
          this.toast.success(
            'Archivos adjuntados',
            `Se adjuntaron ${files.length} archivo(s) al ticket ${ticket.issueKey}.`
          );
          this.extraFiles.set([]);
          this.extraComment.set('');
          this.jiraService.getRequestByKey(ticket.issueKey).subscribe({
            next: (updated) => this.selectedTicket.set(updated),
            error: () => { },
          });
        },
        error: (err) => {
          const msg = extractJiraErrorMessage(err, 'No se pudieron adjuntar los archivos.');
          this.toast.error('Error al adjuntar', msg);
        },
      });
  }

  previousPage(): void {
    const prev = Math.max(0, this.start() - this.limit);
    this.loadRequests(prev);
  }

  nextPage(): void {
    if (this.requestsPage()?.isLastPage) {
      return;
    }
    this.loadRequests(this.start() + this.limit);
  }
}
