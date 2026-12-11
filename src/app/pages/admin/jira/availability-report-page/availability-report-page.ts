import { isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Button } from '../../../../components/button/button';
import { JiraNavTabsComponent } from '../../../../components/jira/jira-nav-tabs/jira-nav-tabs';
import { JiraTicketSuccessComponent } from '../../../../components/jira/jira-ticket-success/jira-ticket-success';
import { AvailabilityRequestDTO, JiraCustomerRequestResponse } from '../../../../schemas/jira';
import { JiraService } from '../../../../services/jira/jira.service';
import { ToastService } from '../../../../services/toast/toast.service';
import { extractJiraErrorMessage, nonBlankValidator } from '../../../../utils/jira-utils';

@Component({
  selector: 'app-availability-report-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    JiraNavTabsComponent,
    JiraTicketSuccessComponent,
    Button,
  ],
  templateUrl: './availability-report-page.html',
})
export class AvailabilityReportPage implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly jiraService = inject(JiraService);
  private readonly toast = inject(ToastService);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly catalog = this.jiraService.catalog;
  protected readonly usingFallback = this.jiraService.usingFallbackCatalog;

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly createdTicket = signal<JiraCustomerRequestResponse | null>(null);

  protected readonly form = this.fb.group({
    summary: ['', [Validators.required, nonBlankValidator]],
    moduloAfectado: [''],
    urgencia: ['', [Validators.required]],
    impacto: ['', [Validators.required]],
    raiseOnBehalfOf: [''],
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.jiraService.loadCatalogOptions();
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.error('Formulario incompleto', 'Completa todos los campos obligatorios.');
      return;
    }

    const raw = this.form.getRawValue();
    const payload: AvailabilityRequestDTO = {
      summary: raw.summary.trim(),
      moduloAfectado: raw.moduloAfectado || null,
      urgencia: raw.urgencia,
      impacto: raw.impacto,
      raiseOnBehalfOf: raw.raiseOnBehalfOf.trim() || null,
    };

    this.submitting.set(true);
    this.errorMessage.set(null);

    this.jiraService
      .createAvailability(payload)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: (response) => {
          this.createdTicket.set(response);
          this.toast.success(
            'Caída del sistema reportada',
            `Se creó el ticket ${response.issueKey} en Jira.`
          );
          this.resetForm();
        },
        error: (err) => {
          const msg = extractJiraErrorMessage(
            err,
            'No se pudo registrar el reporte de caída del sistema.'
          );
          this.errorMessage.set(msg);
          this.toast.error('Error al reportar caída', msg);
        },
      });
  }

  resetForm(): void {
    this.form.reset({
      summary: '',
      moduloAfectado: '',
      urgencia: '',
      impacto: '',
      raiseOnBehalfOf: '',
    });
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
