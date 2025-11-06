import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import {
    ActualizarCantidadRequest,
    CompraResponse,
    DisponibilidadResponse,
    Inventario,
    InventarioConProducto,
    InventarioRequest,
    StockInsuficienteResponse
} from '../models/inventario.model';

@Injectable({
    providedIn: 'root'
})
export class InventarioService {
    private apiUrl = 'http://localhost:8081/api/inventarios';
    
    private httpOptions = {
        headers: new HttpHeaders({
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        })
    };

    constructor(private http: HttpClient) { }
    
    private handleError(error: any) {
        console.error('Error en InventarioService:', error);
        
        if (error.status === 0) {
            // Error de conexión o CORS
            return throwError(() => ({
                status: 0,
                message: 'No se pudo conectar con el servidor. Verifique que el backend esté corriendo.'
            }));
        } else if (error.status === 404) {
            // Endpoint no encontrado
            return throwError(() => ({
                status: 404,
                message: 'La funcionalidad de inventario no está disponible en el backend. Los endpoints de inventario no están implementados.'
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

    getCantidadByProductoId(productoId: number): Observable<InventarioConProducto> {
        console.log(`Obteniendo inventario para producto ${productoId}`);
        return this.http.get<InventarioConProducto>(`${this.apiUrl}/producto/${productoId}`, this.httpOptions).pipe(
            catchError(this.handleError)
        );
    }

    createInventario(inventario: InventarioRequest): Observable<Inventario> {
        console.log('Creando inventario:', inventario);
        return this.http.post<Inventario>(this.apiUrl, inventario, this.httpOptions).pipe(
            catchError(this.handleError)
        );
    }

    actualizarCantidad(productoId: number, request: ActualizarCantidadRequest): Observable<Inventario> {
        console.log(`Actualizando cantidad para producto ${productoId}:`, request);
        return this.http.put<Inventario>(`${this.apiUrl}/producto/${productoId}/cantidad`, request, this.httpOptions).pipe(
            catchError(this.handleError)
        );
    }

    procesarCompra(productoId: number, cantidad: number): Observable<CompraResponse | StockInsuficienteResponse> {
        console.log(`Procesando compra para producto ${productoId}, cantidad: ${cantidad}`);
        return this.http.post<CompraResponse | StockInsuficienteResponse>(
            `${this.apiUrl}/producto/${productoId}/compra`,
            null,
            { ...this.httpOptions, params: { cantidad: cantidad.toString() } }
        ).pipe(
            catchError(this.handleError)
        );
    }

    verificarDisponibilidad(productoId: number, cantidad: number): Observable<DisponibilidadResponse> {
        console.log(`Verificando disponibilidad para producto ${productoId}, cantidad: ${cantidad}`);
        return this.http.get<DisponibilidadResponse>(
            `${this.apiUrl}/producto/${productoId}/disponible`,
            { ...this.httpOptions, params: { cantidad: cantidad.toString() } }
        ).pipe(
            catchError(this.handleError)
        );
    }

    // Método auxiliar para verificar si un producto tiene inventario
    tieneInventario(productoId: number): Observable<boolean> {
        return this.getCantidadByProductoId(productoId).pipe(
            map(() => true),
            catchError(error => {
                if (error.status === 404) {
                    return of(false);
                }
                return throwError(() => error);
            })
        );
    }

    // Método auxiliar para obtener cantidad o null si no tiene inventario
    getCantidadOpcional(productoId: number): Observable<number | null> {
        return this.getCantidadByProductoId(productoId).pipe(
            map(data => data.inventario.cantidad),
            catchError(error => {
                if (error.status === 404) {
                    return of(null);
                }
                return throwError(() => error);
            })
        );
    }
}