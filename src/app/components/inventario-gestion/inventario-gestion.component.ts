import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ActualizarCantidadRequest, InventarioConProducto } from '../../models/inventario.model';
import { Producto } from '../../models/producto.model';
import { InventarioService } from '../../services/inventario.service';
import { ProductoService } from '../../services/producto.service';

@Component({
    selector: 'app-inventario-gestion',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './inventario-gestion.component.html',
    styleUrl: './inventario-gestion.component.css'
})
export class InventarioGestionComponent implements OnInit {
    productos: Producto[] = [];
    inventarios: InventarioConProducto[] = [];
    productosSinInventario: Producto[] = [];
    loading = false;
    error: string | null = null;

    // Para actualizar cantidad
    productoIdSeleccionado: number | null = null;
    nuevaCantidad: number | null = null;

    constructor(
        private productoService: ProductoService,
        private inventarioService: InventarioService
    ) { }

    ngOnInit(): void {
        this.loadProductos();
        this.loadInventarios();
    }

    loadProductos(): void {
        this.loading = true;
        this.error = null;

        this.productoService.getAllProductos().subscribe({
            next: (data) => {
                this.productos = data;
                this.loading = false;
            },
            error: (err) => {
                this.error = 'Error al cargar los productos: ' + err.message;
                this.loading = false;
                console.error('Error loading productos:', err);
            }
        });
    }

    loadInventarios(): void {
        this.loading = true;
        this.error = null;

        // Cargar directamente todos los inventarios individualmente
        // Ya sabemos que el servicio está disponible porque lo verificamos en loadAllInventarios
        this.loadAllInventarios();
    }

    loadAllInventarios(): void {
        this.inventarios = [];
        this.productosSinInventario = [];
        let cargados = 0;

        if (this.productos.length === 0) {
            this.loading = false;
            return;
        }

        this.productos.forEach(producto => {
            this.inventarioService.getCantidadByProductoId(producto.id).subscribe({
                next: (data) => {
                    this.inventarios.push(data);
                    cargados++;
                    this.verificarCargaCompleta(cargados);
                },
                error: (err) => {
                    // Este producto no tiene inventario, lo agregamos a la lista de sin inventario
                    this.productosSinInventario.push(producto);
                    cargados++;
                    console.log(`El producto ${producto.id} (${producto.name}) no tiene inventario registrado.`);
                    this.verificarCargaCompleta(cargados);
                }
            });
        });
    }

    verificarCargaCompleta(cargados: number): void {
        if (cargados === this.productos.length) {
            // Ordenar por ID de producto
            this.inventarios.sort((a, b) => a.inventario.productoId - b.inventario.productoId);
            this.productosSinInventario.sort((a, b) => a.id - b.id);
            this.loading = false;
        }
    }

    actualizarCantidad(): void {
        if (!this.productoIdSeleccionado || this.nuevaCantidad === null || this.nuevaCantidad < 0) {
            alert('Por favor, seleccione un producto y ingrese una cantidad válida.');
            return;
        }

        const request: ActualizarCantidadRequest = {
            cantidad: this.nuevaCantidad
        };

        // Verificar si el producto ya tiene inventario
        const tieneInventario = this.inventarios.some(inv => inv.inventario.productoId === this.productoIdSeleccionado);

        if (tieneInventario) {
            // Actualizar inventario existente
            this.inventarioService.actualizarCantidad(this.productoIdSeleccionado, request).subscribe({
                next: () => {
                    alert('Cantidad actualizada exitosamente.');
                    this.productoIdSeleccionado = null;
                    this.nuevaCantidad = null;
                    this.loadAllInventarios();
                },
                error: (err) => {
                    alert('Error al actualizar la cantidad: ' + (err.message || err.error?.message || 'Error desconocido'));
                }
            });
        } else {
            // Crear nuevo inventario para el producto
            const inventarioRequest = {
                productoId: this.productoIdSeleccionado,
                cantidad: this.nuevaCantidad,
                ubicacion: 'Almacén Principal'
            };

            this.inventarioService.createInventario(inventarioRequest).subscribe({
                next: () => {
                    alert('Inventario creado exitosamente para el producto.');
                    this.productoIdSeleccionado = null;
                    this.nuevaCantidad = null;
                    this.loadAllInventarios();
                },
                error: (err) => {
                    alert('Error al crear el inventario: ' + (err.message || err.error?.message || 'Error desconocido'));
                }
            });
        }
    }

    crearInventarioParaProducto(productoId: number): void {
        const cantidad = prompt('Ingrese la cantidad inicial para el producto:');

        if (cantidad === null || cantidad.trim() === '') {
            return;
        }

        const cantidadNum = Number(cantidad);
        if (isNaN(cantidadNum) || cantidadNum < 0) {
            alert('Por favor, ingrese una cantidad válida (número mayor o igual a 0).');
            return;
        }

        const inventarioRequest = {
            productoId,
            cantidad: cantidadNum,
            ubicacion: 'Almacén Principal'
        };

        this.inventarioService.createInventario(inventarioRequest).subscribe({
            next: () => {
                alert('Inventario creado exitosamente.');
                this.loadAllInventarios();
            },
            error: (err) => {
                alert('Error al crear el inventario: ' + (err.message || err.error?.message || 'Error desconocido'));
            }
        });
    }

    getProductoNombre(productoId: number): string {
        const producto = this.productos.find(p => p.id === productoId);
        return producto ? producto.name : 'Producto no encontrado';
    }
}