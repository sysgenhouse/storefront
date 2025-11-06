# StoreFront

Aplicación web Angular para la gestión de productos e inventario.

## Características

- Listado de productos
- Creación y edición de productos
- Visualización de detalles de productos
- Gestión de inventario
- Procesamiento de compras
- Verificación de disponibilidad de stock

## Tecnologías

- Angular 20
- TypeScript
- HTML5
- CSS3
- RxJS

## Estructura del Proyecto

```
src/
├── app/
│   ├── components/
│   │   ├── producto-form/
│   │   ├── producto-list/
│   │   ├── producto-detail/
│   │   └── inventario-gestion/
│   ├── models/
│   │   ├── producto.model.ts
│   │   └── inventario.model.ts
│   ├── services/
│   │   ├── producto.service.ts
│   │   └── inventario.service.ts
│   ├── app.config.ts
│   ├── app.routes.ts
│   ├── app.ts
│   ├── app.html
│   └── app.css
├── index.html
└── styles.css
```

## Instalación

1. Clonar el repositorio
2. Instalar dependencias con `npm install`
3. Ejecutar la aplicación con `ng serve`

## Configuración del Backend

La aplicación está configurada para conectarse a las APIs del backend en las siguientes URLs:

- API de Productos: `http://localhost:8080/api/productos`
- API de Inventario: `http://localhost:8080/api/inventarios`

## Uso

### Productos

- **Listar productos**: Navegar a `/productos`
- **Crear producto**: Navegar a `/productos/nuevo`
- **Editar producto**: Navegar a `/productos/:id/editar`
- **Ver detalles**: Navegar a `/productos/:id`

### Inventario

- **Gestionar inventario**: Navegar a `/inventario`
- **Actualizar cantidad**: Seleccionar un producto y especificar la nueva cantidad
- **Verificar disponibilidad**: En la vista de detalles de producto, verificar si hay stock suficiente

## Desarrollo

Para ejecutar la aplicación en modo desarrollo:

```bash
ng serve
```

Para construir la aplicación para producción:

```bash
ng build
```

## Pruebas

Para ejecutar las pruebas unitarias:

```bash
ng test
