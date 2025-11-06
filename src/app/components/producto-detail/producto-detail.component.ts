import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { InventarioConProducto } from '../../models/inventario.model';
import { Producto } from '../../models/producto.model';
import { InventarioService } from '../../services/inventario.service';
import { ProductoService } from '../../services/producto.service';

@Component({
    selector: 'app-producto-detail',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './producto-detail.component.html',
    styleUrl: './producto-detail.component.css'
})
export class ProductoDetailComponent implements OnInit {
    producto: Producto | null = null;
    inventario: InventarioConProducto | null = null;
    loading = false;
    error: string | null = null;
    cantidadCompra = 1;
    tieneInventario = false;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private productoService: ProductoService,
        private inventarioService: InventarioService
    ) { }

    ngOnInit(): void {
        const id = Number(this.route.snapshot.paramMap.get('id'));
        if (id) {
            this.loadProducto(id);
            this.loadInventario(id);
        }
    }

    loadProducto(id: number): void {
        this.loading = true;
        this.error = null;

        this.productoService.getProductoById(id).subscribe({
            next: (data) => {
                this.producto = data;
                this.loading = false;
            },
            error: (err) => {
                this.error = 'Error al cargar el producto: ' + err.message;
                this.loading = false;
                console.error('Error loading producto:', err);
            }
        });
    }

    loadInventario(id: number): void {
        this.inventarioService.getCantidadByProductoId(id).subscribe({
            next: (data) => {
                this.inventario = data;
                this.tieneInventario = true;
            },
            error: (err) => {
                console.log('El producto no tiene inventario registrado:', err);
                this.tieneInventario = false;
                this.inventario = null;
            }
        });
    }

    comprar(): void {
        if (!this.producto || this.cantidadCompra <= 0) {
            return;
        }

        if (!this.tieneInventario) {
            alert('Este producto no tiene inventario registrado. No se puede realizar la compra.');
            return;
        }

        this.inventarioService.procesarCompra(this.producto.id, this.cantidadCompra).subscribe({
            next: (response) => {
                alert('Compra realizada con éxito: ' + JSON.stringify(response));
                this.loadInventario(this.producto!.id);
            },
            error: (err) => {
                alert('Error al procesar la compra: ' + err.error?.message || err.message);
            }
        });
    }

    verificarDisponibilidad(): void {
        if (!this.producto || this.cantidadCompra <= 0) {
            return;
        }

        if (!this.tieneInventario) {
            alert('Este producto no tiene inventario registrado. No se puede verificar la disponibilidad.');
            return;
        }

        this.inventarioService.verificarDisponibilidad(this.producto.id, this.cantidadCompra).subscribe({
            next: (response) => {
                const mensaje = response.disponible
                    ? `Hay ${response.cantidadDisponible} unidades disponibles.`
                    : `Solo hay ${response.cantidadDisponible} unidades disponibles, no es suficiente para tu solicitud.`;
                alert(mensaje);
            },
            error: (err) => {
                alert('Error al verificar disponibilidad: ' + err.error?.message || err.message);
            }
        });
    }

    getStockStatus(): { text: string; class: string } {
        if (!this.tieneInventario) {
            return { text: 'Sin registro de inventario', class: 'no-stock' };
        }

        if (!this.inventario) {
            return { text: 'Sin registro de inventario', class: 'no-stock' };
        }

        const cantidad = this.inventario.inventario.cantidad;
        
        if (cantidad === 0) {
            return { text: 'Agotado', class: 'out-of-stock' };
        } else if (cantidad <= 5) {
            return { text: `Últimas ${cantidad} unidades`, class: 'low-stock' };
        } else {
            return { text: `${cantidad} unidades disponibles`, class: 'in-stock' };
        }
    }

    puedeComprar(): boolean {
        return this.tieneInventario &&
               this.inventario !== null &&
               this.inventario.inventario.cantidad > 0;
    }
}