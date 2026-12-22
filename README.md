# Frontend y Backend - Productos Financieros Banco Pichincha

Este proyecto es una aplicación frontend desarrollada para la gestión y visualización de productos financieros del Banco Pichincha. La aplicación permite listar, buscar, agregar, editar y eliminar productos financieros a través de una interfaz web moderna y responsive.

## 🚀 Características Principales

- **Gestión completa de productos financieros**
- **Interfaz de usuario moderna y responsive**
- **Validaciones en tiempo real**
- **Búsqueda y filtrado de productos**
- **Operaciones CRUD completas**

## 📋 Funcionalidades

### F1. Listado de Productos Financieros
- Visualización de todos los productos financieros ofertados por el Banco Pichincha
- Carga de datos desde API REST
- Interfaz basada en el diseño D1

### F2. Búsqueda de Productos
- Campo de búsqueda de texto para filtrar productos
- Búsqueda en tiempo real
- Interfaz integrada en el diseño D1

### F3. Control de Registros
- Visualización del número total de resultados
- Selector de cantidad de registros por página (5, 10, 20)
- Paginación automática

### F4. Agregar Producto
- Botón "Agregar" para navegación al formulario de registro
- Formulario con validaciones completas:
  - **ID**: Requerido, 3-10 caracteres, verificación de unicidad
  - **Nombre**: Requerido, 5-100 caracteres
  - **Descripción**: Requerido, 10-200 caracteres
  - **Logo**: Requerido
  - **Fecha de Liberación**: Requerida, igual o mayor a fecha actual
  - **Fecha de Revisión**: Requerida, exactamente un año posterior a fecha de liberación
- Botones "Agregar" y "Reiniciar"
- Validación visual de errores por campo

### F5. Editar Producto
- Menú contextual dropdown por producto
- Formulario de edición con ID deshabilitado
- Mismas validaciones que el formulario de creación
- Navegación fluida entre pantallas

### F6. Eliminar Producto
- Opción de eliminar en menú contextual
- Modal de confirmación con botones "Cancelar" y "Eliminar"
- Eliminación segura con confirmación

## 🎨 Diseños de Referencia

El proyecto implementa los siguientes diseños:

- **D1**: Listado principal y búsqueda de productos
- **D2**: Formularios de creación y edición
- **D3**: Menús contextuales y botón principal
- **D4**: Modal de confirmación de eliminación

## 🛠️ Tecnologías Utilizadas

```
- HTML5
- CSS3
- Typescript
- JavaScript
- [Framework/Librería utilizada Angular]
- [Otras dependencias específicas]
```

## 📦 Instalación y Ejecución

### 1. Backend (`http://localhost:3002`)
Abre una terminal en la carpeta del backend, instala dependencias y arranca el servidor en modo desarrollo[cite: 16]:

```bash
npm install
npm run start:dev
```

## 📦 Instalación de app angular
### 2. Angular (`http://localhost:4200`)

1. Instala las dependencias:
```
npm install
npm start
```



## 🧪 Validaciones Implementadas

### Validaciones de Formulario

| Campo | Validaciones |
|-------|-------------|
| ID | Requerido, 3-10 caracteres, unicidad via API |
| Nombre | Requerido, 5-100 caracteres |
| Descripción | Requerido, 10-200 caracteres |
| Logo | Requerido |
| Fecha Liberación | Requerida, >= fecha actual |
| Fecha Revisión | Requerida, = fecha liberación + 1 año |


## 🧪 Pruebas Unitarias (Jest)

El proyecto utiliza **Jest** con `ts-jest` y `setup-jest.ts` (configurado en `jest.config.ts` y `tsconfig.spec.json`).

- Ejecutar toda la suite:
```bash
  npm test
  ```
  Ejecutar un spec específico:

```Bash
npm test -- app.component.spec.ts
npm test -- header.component.spec.ts
npm test -- product-table.component.spec.ts
npm test -- product-form.component.spec.ts
```
Ejecutar con reporte de cobertura:

```Bash
npm run test:coverage
```
Respaldo (solo si faltan dependencias al instalar):

```Bash
npm install -D jest ts-jest @types/jest
npm install -D jest-environment-jsdom


