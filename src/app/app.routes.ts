import { Routes } from '@angular/router';
import { ProductoListComponent } from './components/producto-list/producto-list.component';
import { ProductoDetailComponent } from './components/producto-detail/producto-detail.component';
import { ProductoFormComponent } from './components/producto-form/producto-form.component';
import { InventarioGestionComponent } from './components/inventario-gestion/inventario-gestion.component';

export const routes: Routes = [
    { path: '', redirectTo: '/productos', pathMatch: 'full' },
    { path: 'productos', component: ProductoListComponent },
    { path: 'productos/nuevo', component: ProductoFormComponent },
    { path: 'productos/:id', component: ProductoDetailComponent },
    { path: 'productos/:id/editar', component: ProductoFormComponent },
    { path: 'inventario', component: InventarioGestionComponent },
    { path: '**', redirectTo: '/productos' }
];
