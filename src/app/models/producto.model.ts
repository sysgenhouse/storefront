export interface Producto {
    id: number;
    name: string;
    precio: number;
    sku: string;
    cantidad?: number; // Campo opcional para cantidad
}

export interface ProductoRequest {
    name: string;
    precio: number;
    sku: string;
    cantidad?: number; // Campo opcional para cantidad al crear
}

export interface ProductoUpdateRequest {
    name?: string;
    precio?: number;
    sku?: string;
    cantidad?: number; // Campo opcional para cantidad al actualizar
}

export interface ProductoConInventario extends Producto {
    cantidadDisponible?: number | null;
    tieneInventario: boolean;
}
