import { isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Button } from '../../../../components/button/button';
import { JiraFileUploadComponent } from '../../../../components/jira/jira-file-upload/jira-file-upload';
import { JiraNavTabsComponent } from '../../../../components/jira/jira-nav-tabs/jira-nav-tabs';
import { JiraTicketSuccessComponent } from '../../../../components/jira/jira-ticket-success/jira-ticket-success';
import { ChangeRequestDTO, JiraCustomerRequestResponse } from '../../../../schemas/jira';
import { JiraService } from '../../../../services/jira/jira.service';
import { ToastService } from '../../../../services/toast/toast.service';
import {
  dateRangeValidator,
  extractJiraErrorMessage,
  nonBlankValidator,
  toOffsetDateTimeIso,
} from '../../../../utils/jira-utils';

@Component({
  selector: 'app-change-request-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    JiraNavTabsComponent,
    JiraFileUploadComponent,
    JiraTicketSuccessComponent,
    Button,
  ],
  templateUrl: './change-request-page.html',
})
export class ChangeRequestPage implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly jiraService = inject(JiraService);
  private readonly toast = inject(ToastService);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly catalog = this.jiraService.catalog;
  protected readonly usingFallback = this.jiraService.usingFallbackCatalog;

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly selectedFiles = signal<File[]>([]);
  protected readonly createdTicket = signal<JiraCustomerRequestResponse | null>(null);

  protected readonly form = this.fb.group(
    {
      summary: ['', [Validators.required, nonBlankValidator]],
      moduloAfectado: ['', [Validators.required]],
      prioridadCambio: ['', [Validators.required]],
      impacto: ['', [Validators.required]],
      urgencia: ['', [Validators.required]],
      razonCambio: ['', [Validators.required]],
      planImplementacion: [''],
      planPruebas: [''],
      fechaInicioDesarrollo: [''],
      fechaFinDesarrollo: [''],
      raiseOnBehalfOf: [''],
    },
    {
      validators: [dateRangeValidator('fechaInicioDesarrollo', 'fechaFinDesarrollo')],
    }
  );

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.jiraService.loadCatalogOptions();
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      const message = this.form.hasError('dateRangeInvalid')
        ? 'La fecha de fin del desarrollo no puede ser anterior a la fecha de inicio.'
        : 'Completa todos los campos obligatorios.';
      this.toast.error('Formulario inválido', message);
      return;
    }

    const raw = this.form.getRawValue();
    const payload: ChangeRequestDTO = {
      summary: raw.summary.trim(),
      moduloAfectado: raw.moduloAfectado,
      prioridadCambio: raw.prioridadCambio,
      impacto: raw.impacto,
      urgencia: raw.urgencia,
      razonCambio: raw.razonCambio,
      planImplementacion: raw.planImplementacion.trim() || null,
      planPruebas: raw.planPruebas.trim() || null,
      fechaInicioDesarrollo: toOffsetDateTimeIso(raw.fechaInicioDesarrollo),
      fechaFinDesarrollo: toOffsetDateTimeIso(raw.fechaFinDesarrollo),
      raiseOnBehalfOf: raw.raiseOnBehalfOf.trim() || null,
    };

    this.submitting.set(true);
    this.errorMessage.set(null);

    this.jiraService
      .createChange(payload, this.selectedFiles())
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: (response) => {
          this.createdTicket.set(response);
          this.toast.success(
            'Solicitud de cambio registrada',
            `Se creó el ticket ${response.issueKey} en Jira.`
          );
          this.resetForm();
        },
        error: (err) => {
          const msg = extractJiraErrorMessage(err, 'No se pudo registrar la solicitud de cambio.');
          this.errorMessage.set(msg);
          this.toast.error('Error al crear solicitud', msg);
        },
      });
  }

  resetForm(): void {
    this.form.reset({
      summary: '',
      moduloAfectado: '',
      prioridadCambio: '',
      impacto: '',
      urgencia: '',
      razonCambio: '',
      planImplementacion: '',
      planPruebas: '',
      fechaInicioDesarrollo: '',
      fechaFinDesarrollo: '',
      raiseOnBehalfOf: '',
    });
    this.selectedFiles.set([]);
  }

  startNewRequest(): void {
    this.createdTicket.set(null);
    this.errorMessage.set(null);
    this.resetForm();
  }

  protected isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }
}
