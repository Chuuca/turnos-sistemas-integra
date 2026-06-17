import { Routes } from '@angular/router';
import { PantallaCliente } from './features/pantalla-cliente/pantalla-cliente/pantalla-cliente';
import { Dashboard } from './features/dashboard/dashboard/dashboard';
import { Configuracion } from './features/configuracion/configuracion';
import { Reportes } from './features/reportes/reportes';
import { Inicio } from './features/inicio/inicio';
export const routes: Routes = [
  { path: '', component: Inicio },
  { path: 'display', component: PantallaCliente },
  { path: 'dashboard', component: Dashboard },
  { path: 'configuracion', component: Configuracion },
  { path: 'reportes', component: Reportes },
];