import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { BreadcrumbsComponent } from '../../breadcrumbs/breadcrumbs';

interface JiraTabItem {
  label: string;
  path: string;
  exact: boolean;
  iconClass: string;
}

@Component({
  selector: 'app-jira-nav-tabs',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, BreadcrumbsComponent],
  template: `
    <div class="space-y-4">
      <app-breadcrumbs></app-breadcrumbs>

      <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-800">{{ title() }}</h1>
          @if (subtitle()) {
            <p class="text-sm text-gray-500 mt-1">{{ subtitle() }}</p>
          }
        </div>

        @if (usingFallback()) {
          <span
            class="inline-flex items-center gap-1.5 self-start rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20"
            title="No se pudo consultar /api/jira/requests/options; se usan las opciones locales por defecto."
          >
            <i class="ph ph-warning-circle text-sm"></i>
            Catálogo local activo
          </span>
        }
      </div>

      <nav
        class="flex flex-wrap gap-2 border-b border-[var(--color-border-stroke)] pb-3"
        aria-label="Navegación de Mesa de Ayuda"
      >
        @for (tab of tabs; track tab.path) {
          <a
            [routerLink]="tab.path"
            [routerLinkActiveOptions]="{ exact: tab.exact }"
            routerLinkActive="bg-primary text-white border-primary shadow-sm"
            class="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors"
          >
            <i [class]="tab.iconClass + ' text-base'"></i>
            <span>{{ tab.label }}</span>
          </a>
        }
      </nav>
    </div>
  `,
})
export class JiraNavTabsComponent {
  title = input.required<string>();
  subtitle = input<string>('');
  usingFallback = input<boolean>(false);

  protected readonly tabs: JiraTabItem[] = [
    {
      label: 'Resumen y Tickets',
      path: '/admin/soporte',
      exact: true,
      iconClass: 'ph ph-list-bullets',
    },
    {
      label: 'Reporte de Incidencias',
      path: '/admin/soporte/incidencia',
      exact: true,
      iconClass: 'ph ph-bug',
    },
    {
      label: 'Solicitud de Cambios',
      path: '/admin/soporte/cambio',
      exact: true,
      iconClass: 'ph ph-git-diff',
    },
    {
      label: 'Caída del Sistema',
      path: '/admin/soporte/disponibilidad',
      exact: true,
      iconClass: 'ph ph-warning-octagon',
    },
  ];
}
