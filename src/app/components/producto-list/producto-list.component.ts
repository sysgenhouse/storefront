import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Producto, ProductoConInventario } from '../../models/producto.model';
import { ProductoService } from '../../services/producto.service';
import { InventarioService } from '../../services/inventario.service';

@Component({
    selector: 'app-producto-list',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './producto-list.component.html',
    styleUrl: './producto-list.component.css'
})
export class ProductoListComponent implements OnInit {
    productos: ProductoConInventario[] = [];
    loading = false;
    error: string | null = null;

    constructor(
        private productoService: ProductoService,
        private inventarioService: InventarioService
    ) { }

    ngOnInit(): void {
        this.loadProductos();
    }

    loadProductos(): void {
        this.loading = true;
        this.error = null;

        this.productoService.getAllProductos().subscribe({
            next: (data) => {
                // Convertir a ProductoConInventario y cargar inventario para cada producto
                this.productos = data.map(producto => ({
                    ...producto,
                    tieneInventario: false,
                    cantidadDisponible: undefined
                }));

                // Cargar información de inventario para cada producto
                this.cargarInventarioParaProductos();
            },
            error: (err) => {
                this.error = 'Error al cargar los productos: ' + err.message;
                this.loading = false;
                console.error('Error loading productos:', err);
            }
        });
    }

    cargarInventarioParaProductos(): void {
        let productosProcesados = 0;

        if (this.productos.length === 0) {
            this.loading = false;
            return;
        }

        this.productos.forEach(producto => {
            this.inventarioService.getCantidadByProductoId(producto.id).subscribe({
                next: (data) => {
                    producto.cantidadDisponible = data.inventario.cantidad;
                    producto.tieneInventario = true;
                    productosProcesados++;

                    if (productosProcesados === this.productos.length) {
                        this.loading = false;
                    }
                },
                error: (err) => {
                    // El producto no tiene inventario, pero eso está bien
                    producto.cantidadDisponible = 0;
                    producto.tieneInventario = false;
                    productosProcesados++;

                    if (productosProcesados === this.productos.length) {
                        this.loading = false;
                    }
                    console.log(`El producto ${producto.id} no tiene inventario registrado:`, err);
                }
            });
        });
    }

    deleteProducto(id: number): void {
        if (confirm('¿Está seguro de que desea eliminar este producto?')) {
            this.productoService.deleteProducto(id).subscribe({
                next: () => {
                    this.loadProductos();
                },
                error: (err) => {
                    this.error = 'Error al eliminar el producto: ' + err.message;
                    console.error('Error deleting producto:', err);
                }
            });
        }
    }
}
