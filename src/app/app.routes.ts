import { ActivatedRouteSnapshot, Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { HomePage } from './pages/home-page/home-page';
import { SignUpPage } from './pages/sign-up-page/sign-up-page';
import { ReservationPage } from './pages/reservation-page/reservation-page';
import { AdminDashboard } from './pages/admin/admin-dashboard/admin-dashboard';
import { ListadoCajasComponent } from './pages/admin/cajero/listadocajas/listadocajas.component';
import { CajeroListComponent, CajeroPage } from './pages/admin/cajero/listado_cajero/cajero-page';
import { PagoPage } from './pages/admin/pago/pago-page/pago-page';
import { ActualizarCanchaComponent } from './pages/admin/cajero/update-cancha/update-cancha';
import { AdminCanchasPage } from './pages/admin/canchas/canchas';
import { isCashierGuard } from './guards/is-cashier-guard';
import { isLoggedInGuard } from './guards/is-logged-in-guard';
import { NotAuthorizedPage } from './pages/not-authorized/not-authorized';
import { NotFoundPage } from './pages/not-found/not-found';
import { ViewReservations } from './pages/admin/reservacion/view-reservations/view-reservations';
import { ReservationDetails } from './pages/admin/reservacion/reservation-details/reservation-details';
import { TCPageComponent } from './pages/T&C/tc-page';


const pagoBreadcrumb = (route: ActivatedRouteSnapshot): string => {
  const pagoId = route.paramMap.get('pagoId');
  return pagoId ? `Pago ${pagoId}` : 'Pago';
};

const cajeroBreadcrumb = (route: ActivatedRouteSnapshot): string => {
  const cajeroId = route.paramMap.get('cajeroId');
  return cajeroId ? `Sesiones de Cajero ${cajeroId}` : 'Cajero';
};

const reservationBreadcrumb = (route: ActivatedRouteSnapshot): string => {
  const reservationId = route.paramMap.get('reservacionId');
  return reservationId ? `Reservacion ${reservationId}` : 'Reservacion';
};

import { ListadoReviews } from './pages/listado-reviews/listado-reviews';
import { ListadoUsers } from './pages/listado-users/listado-users';
import { Transacciones } from './pages/admin/cajero/transacciones/transacciones';
import { CerrarSesionCajeroComponent } from './pages/admin/cajero/cerrarsesioncajero/cerrarsesioncajero.component';
import { MisReservaciones } from './pages/usuario/mis-reservaciones/mis-reservaciones';
import { BovedaPage } from './pages/admin/boveda-page/boveda-page';
import { JiraSupportHubPage } from './pages/admin/jira/jira-support-hub/jira-support-hub';
import { IncidentReportPage } from './pages/admin/jira/incident-report-page/incident-report-page';
import { ChangeRequestPage } from './pages/admin/jira/change-request-page/change-request-page';
import { AvailabilityReportPage } from './pages/admin/jira/availability-report-page/availability-report-page';

export const routes: Routes = [
  {
    path: '',
    component: HomePage,
  },
  {
    path: 'login',
    component: Login,
  },
  {
    path: 'signup',
    component: SignUpPage,
  },
  {
    path: 'reservar/:canchaId',
    component: ReservationPage,
    canActivate: [isLoggedInGuard],
  },
  {
    path: 'usuario',
    canActivate: [isLoggedInGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'mis-reservaciones',
      },
      {
        path: 'mis-reservaciones',
        component: MisReservaciones,
        data: { breadcrumb: 'Mis reservaciones' }
      }
    ]
  },
  {
    path: 'admin',
    data: { breadcrumb: 'Admin' },
    canActivateChild: [isCashierGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        component: AdminDashboard,
        data: {
          breadcrumb: 'Dashboard',
        },
      },
      {
        path: 'reviews',
        component: ListadoReviews,
        data: { breadcrumb: 'Reviews' },
      },

      {
        path: 'users',
        component: ListadoUsers,
        data: { breadcrumb: 'Usuarios' },
      },

      {
        path: 'cajero',
        component: CajeroPage,
        data: { breadcrumb: 'Cajeros' },
        children: [
          {
            path: '',
            component: CajeroListComponent,
          },
          {
            path: 'resumen/:cajeroId',
            component: ListadoCajasComponent,
            data: { breadcrumb: cajeroBreadcrumb },
          },
          {
            path: 'transacciones/:sesionId',
            component: Transacciones,
            data: { breadcrumb: 'Transacciones' },
          },
          {
            path: 'cuadrar',
            component: CerrarSesionCajeroComponent,
            data: { breadcrumb: 'Cerrar Sesión de Cajero' },
          },
        ],
      },
      {
        path: 'pago',
        data: { breadcrumb: 'Pagos' },
        children: [
          {
            path: ':pagoId',
            component: PagoPage,
            data: { breadcrumb: pagoBreadcrumb },
          },
        ],
      },
      {
        path: 'canchas',
        data: { breadcrumb: 'Canchas' },
        children: [
          {
            path: '',
            component: AdminCanchasPage,
          },
          {
            path: 'actualizar',
            component: ActualizarCanchaComponent,
            data: { breadcrumb: 'Actualizar Cancha' },
          },
          {
            path: 'actualizar/:id',
            component: ActualizarCanchaComponent,
            data: { breadcrumb: 'Actualizar Cancha' },
          },
        ],
      },
      {
        path: 'Boveda',
        data: { breadcrumb: 'Bóveda' },
        component: BovedaPage
      },
      {
        path: 'ver-reservaciones',
        data: { breadcrumb: 'Reservaciones' },

        children: [
          {
            path: '',
            component: ViewReservations,
          },
          {
            path: ':reservacionId',
            component: ReservationDetails,
            data: { breadcrumb: reservationBreadcrumb },
          },
        ],
      },
      {
        path: 'soporte',
        data: { breadcrumb: 'Mesa de Ayuda' },
        children: [
          {
            path: '',
            component: JiraSupportHubPage,
          },
          {
            path: 'incidencia',
            component: IncidentReportPage,
            data: { breadcrumb: 'Reporte de Incidencias' },
          },
          {
            path: 'cambio',
            component: ChangeRequestPage,
            data: { breadcrumb: 'Solicitud de Cambios' },
          },
          {
            path: 'disponibilidad',
            component: AvailabilityReportPage,
            data: { breadcrumb: 'Caída del Sistema' },
          },
        ],
      },
    ],
  },
  {
    path: 'terminos',
    component: TCPageComponent,
  },
  {
    path: 'not-authorized',
    component: NotAuthorizedPage,
  },
  {
    path: 'not-found',
    component: NotFoundPage,
  },
  {
    path: '**',
    redirectTo: 'not-found',
  },
  {
    path: 'not-authorized',
    component: NotAuthorizedPage,
  },
  {
    path: 'not-found',
    component: NotFoundPage,
  },
  {
    path: '**',
    redirectTo: 'not-found',
  },
];
