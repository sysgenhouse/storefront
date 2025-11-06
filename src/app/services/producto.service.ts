import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError, forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { Producto, ProductoRequest, ProductoUpdateRequest, ProductoConInventario } from '../models/producto.model';
import { InventarioService } from './inventario.service';

@Injectable({
    providedIn: 'root'
})
export class ProductoService {
    private apiUrl = 'http://localhost:8080/api/productos';

    private httpOptions = {
        headers: new HttpHeaders({
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        })
    };

    constructor(
        private http: HttpClient,
        private inventarioService: InventarioService
    ) { }

    private handleError(error: any) {
        console.error('Error en ProductoService:', error);

        if (error.status === 0) {
            // Error de conexión o CORS
            return throwError(() => ({
                status: 0,
                message: 'No se pudo conectar con el servidor. Verifique que el backend esté corriendo y que no haya problemas de CORS.'
            }));
        } else if (error.status >= 400 && error.status < 500) {
            // Error del cliente
            const errorMessage = error.error?.message || error.message || 'Error en la solicitud';
            return throwError(() => ({
                status: error.status,
                message: errorMessage
            }));
        } else if (error.status >= 500) {
            // Error del servidor
            return throwError(() => ({
                status: error.status,
                message: 'Error interno del servidor. Intente nuevamente más tarde.'
            }));
        }

        return throwError(() => ({
            status: error.status,
            message: error.message || 'Error desconocido'
        }));
    }

    getAllProductos(): Observable<Producto[]> {
        return this.http.get<Producto[]>(this.apiUrl);
    }

    getProductoById(id: number): Observable<Producto> {
        return this.http.get<Producto>(`${this.apiUrl}/${id}`);
    }

    createProducto(producto: ProductoRequest): Observable<Producto> {
        console.log('Creando producto:', producto);
        return this.http.post<Producto>(this.apiUrl, producto, this.httpOptions).pipe(
            catchError(this.handleError)
        );
    }

    updateProducto(id: number, producto: ProductoRequest): Observable<Producto> {
        console.log('Actualizando producto:', id, producto);
        return this.http.put<Producto>(`${this.apiUrl}/${id}`, producto, this.httpOptions).pipe(
            catchError(this.handleError)
        );
    }

    updateProductoParcial(id: number, producto: ProductoUpdateRequest): Observable<Producto> {
        return this.http.patch<Producto>(`${this.apiUrl}/${id}`, producto);
    }

    deleteProducto(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    // Método para obtener productos con información de inventario
    getProductosConInventario(): Observable<ProductoConInventario[]> {
        return this.getAllProductos().pipe(
            switchMap(productos => {
                if (productos.length === 0) {
                    return of([]);
                }

                // Para cada producto, obtener su información de inventario
                const inventarioRequests = productos.map(producto =>
                    this.inventarioService.getCantidadOpcional(producto.id).pipe(
                        map(cantidad => ({
                            ...producto,
                            cantidadDisponible: cantidad,
                            tieneInventario: cantidad !== null
                        }))
                    )
                );

                return forkJoin(inventarioRequests);
            })
        );
    }

    // Método para obtener un producto con su información de inventario
    getProductoConInventario(id: number): Observable<ProductoConInventario> {
        return this.getProductoById(id).pipe(
            switchMap(producto => {
                return this.inventarioService.getCantidadOpcional(id).pipe(
                    map(cantidad => ({
                        ...producto,
                        cantidadDisponible: cantidad,
                        tieneInventario: cantidad !== null
                    }))
                );
            })
        );
    }
}
