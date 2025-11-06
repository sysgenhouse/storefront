import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Producto, ProductoRequest } from '../../models/producto.model';
import { ProductoService } from '../../services/producto.service';
import { InventarioService } from '../../services/inventario.service';

@Component({
    selector: 'app-producto-form',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './producto-form.component.html',
    styleUrl: './producto-form.component.css'
})
export class ProductoFormComponent implements OnInit {
    producto: Producto = {
        id: 0,
        name: '',
        precio: 0,
        sku: '',
        cantidad: 0
    };

    isEditing = false;
    loading = false;
    error: string | null = null;
    tieneInventario = false;

    constructor(
        private router: Router,
        private productoService: ProductoService,
        private inventarioService: InventarioService
    ) { }

    ngOnInit(): void {
        // Verificar si estamos editando un producto existente
        const url = this.router.url;

        if (url.includes('/editar')) {
            // Estamos editando un producto existente
            const urlSegments = url.split('/');
            const idIndex = urlSegments.findIndex(segment => segment === 'editar') - 1;
            const id = Number(urlSegments[idIndex]);

            if (id) {
                this.isEditing = true;
                this.loadProducto(id);
            }
        }
    }

    loadProducto(id: number): void {
        this.loading = true;
        this.error = null;

        this.productoService.getProductoById(id).subscribe({
            next: (data) => {
                this.producto = data;
                // Verificar si tiene inventario para cargar la cantidad
                this.cargarInventarioProducto(id);
            },
            error: (err) => {
                this.error = 'Error al cargar el producto: ' + err.message;
                this.loading = false;
                console.error('Error loading producto:', err);
            }
        });
    }

    cargarInventarioProducto(id: number): void {
        this.inventarioService.getCantidadByProductoId(id).subscribe({
            next: (data) => {
                this.producto.cantidad = data.inventario.cantidad;
                this.tieneInventario = true;
                this.loading = false;
            },
            error: (err) => {
                // El producto no tiene inventario, pero eso está bien
                this.producto.cantidad = 0;
                this.tieneInventario = false;
                this.loading = false;
                console.log('El producto no tiene inventario registrado:', err);
            }
        });
    }

    saveProducto(): void {
        // Resetear errores anteriores
        this.error = null;

        // Validaciones más flexibles
        if (!this.producto.name || this.producto.name.trim() === '') {
            this.error = 'El nombre del producto es requerido.';
            return;
        }

        if (!this.producto.sku || this.producto.sku.trim() === '') {
            this.error = 'El SKU es requerido.';
            return;
        }

        if (isNaN(this.producto.precio) || this.producto.precio <= 0) {
            this.error = 'El precio debe ser un número mayor a 0.';
            return;
        }

        this.loading = true;

        const productoRequest: ProductoRequest = {
            name: this.producto.name.trim(),
            precio: Number(this.producto.precio),
            sku: this.producto.sku.trim().toUpperCase(),
            cantidad: this.producto.cantidad || 0
        };

        // Debug: mostrar los datos que se enviarán
        console.log('Enviando producto:', productoRequest);

        if (this.isEditing) {
            // Actualizar producto existente
            this.productoService.updateProducto(this.producto.id, productoRequest).subscribe({
                next: () => {
                    // Si se proporcionó una cantidad, actualizar también el inventario
                    if (this.producto.cantidad !== undefined && this.producto.cantidad >= 0) {
                        this.actualizarInventarioProducto(this.producto.id, this.producto.cantidad);
                    } else {
                        this.loading = false;
                        alert('Producto actualizado exitosamente.');
                        this.router.navigate(['/productos']);
                    }
                },
                error: (err) => {
                    this.loading = false;
                    if (err.status === 0) {
                        this.error = 'Error de conexión: No se pudo conectar con el servidor. Verifique que el backend esté corriendo.';
                    } else {
                        this.error = 'Error al actualizar el producto: ' + (err.message || err.error?.message || 'Error desconocido');
                    }
                    console.error('Error updating producto:', err);
                }
            });
        } else {
            // Crear nuevo producto
            this.productoService.createProducto(productoRequest).subscribe({
                next: (newProducto) => {
                    // Si se proporcionó una cantidad, crear también el inventario
                    if (this.producto.cantidad !== undefined && this.producto.cantidad > 0) {
                        this.crearInventarioProducto(newProducto.id, this.producto.cantidad);
                    } else {
                        this.loading = false;
                        alert('Producto creado exitosamente.');
                        this.router.navigate(['/productos']);
                    }
                },
                error: (err) => {
                    this.loading = false;
                    if (err.status === 0) {
                        this.error = 'Error de conexión: No se pudo conectar con el servidor. Verifique que el backend esté corriendo.';
                    } else {
                        this.error = 'Error al crear el producto: ' + (err.message || err.error?.message || 'Error desconocido');
                    }
                    console.error('Error creating producto:', err);
                }
            });
        }
    }

    actualizarInventarioProducto(productoId: number, cantidad: number): void {
        const request = { cantidad };

        this.inventarioService.actualizarCantidad(productoId, request).subscribe({
            next: () => {
                this.loading = false;
                alert('Producto y cantidad actualizados exitosamente.');
                this.router.navigate(['/productos']);
            },
            error: (err) => {
                this.loading = false;
                if (err.status === 404) {
                    // Si no existe el inventario, crearlo
                    this.crearInventarioProducto(productoId, cantidad);
                } else {
                    alert('Producto actualizado pero error al actualizar la cantidad: ' + (err.message || err.error?.message || 'Error desconocido'));
                    this.router.navigate(['/productos']);
                }
            }
        });
    }

    crearInventarioProducto(productoId: number, cantidad: number): void {
        const inventarioRequest = {
            productoId,
            cantidad,
            ubicacion: 'Almacén Principal'
        };

        this.inventarioService.createInventario(inventarioRequest).subscribe({
            next: () => {
                this.loading = false;
                alert('Producto y cantidad creados exitosamente.');
                this.router.navigate(['/productos']);
            },
            error: (err) => {
                this.loading = false;
                alert('Producto creado pero error al crear la cantidad: ' + (err.message || err.error?.message || 'Error desconocido'));
                this.router.navigate(['/productos']);
            }
        });
    }

    cancel(): void {
        this.router.navigate(['/productos']);
    }
}
