export interface Inventario {
    id: number;
    productoId: number;
    cantidad: number;
    ubicacion: string;
}

export interface InventarioRequest {
    productoId: number;
    cantidad: number;
    ubicacion: string;
}

export interface ActualizarCantidadRequest {
    cantidad: number;
}

export interface InventarioConProducto {
    inventario: Inventario;
    producto?: any;
}

export interface DisponibilidadResponse {
    productoId: number;
    cantidadSolicitada: number;
    cantidadDisponible: number;
    disponible: boolean;
}

export interface CompraResponse {
    message: string;
    productoId: number;
    cantidadComprada: number;
}

export interface StockInsuficienteResponse {
    message: string;
    productoId: number;
    cantidadSolicitada: number;
}