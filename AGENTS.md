# AGENTS.md

## Proyecto

Marketplace universitario para compra y venta de productos entre estudiantes.

Objetivo:
Permitir publicar, buscar y visualizar productos de manera rápida, simple y organizada.

---

## Arquitectura Actual

El proyecto usa este repositorio como API Gateway y separa la lógica principal en microservicios:

```text
backend/                         # API Gateway
microservices/
  product-service/               # Productos y categorias
  user-service/                  # Usuarios, registro y login
frontend/                        # Cliente HTML/CSS/JS
```

El frontend debe comunicarse con el API Gateway en `http://localhost:3000`.
El gateway delega internamente a:

* Product Service: `http://localhost:3002`
* User Service: `http://localhost:3003`

---

## Stack

Frontend:

* HTML5
* CSS3
* JavaScript Vanilla (ES6+)

Backend / Gateway / Microservicios:

* Node.js
* Express
* GraphQL
* Axios para comunicacion entre servicios

Base de datos:

* MongoDB
* Mongoose

Package manager:

* pnpm

---

## Reglas Globales

* Usar únicamente JavaScript
* No usar TypeScript
* No usar frameworks frontend
* Mantener código modular y legible
* Priorizar simplicidad sobre complejidad
* Usar async/await
* Evitar lógica duplicada
* Crear funciones pequeñas y reutilizables
* Mantener nombres descriptivos
* Comentarios solo cuando aporten contexto importante
* No instalar dependencias innecesarias

---

## Comandos

Instalar dependencias:

```bash
pnpm install
```

Iniciar todo el proyecto:

```bash
pnpm run dev
```

Iniciar servicios por separado:

```bash
pnpm run dev:backend
pnpm run dev:products
pnpm run dev:users
pnpm run dev:frontend
```

---

## Responsabilidades

`backend/`:

* Expone REST y GraphQL públicos
* Funciona como API Gateway
* No accede directamente a MongoDB
* Se comunica con microservicios mediante HTTP

`microservices/product-service/`:

* Gestiona productos
* Gestiona categorías
* Accede a la colección `products`

`microservices/user-service/`:

* Gestiona usuarios
* Gestiona registro y login
* Accede a la colección `users`

---

## Restricciones

Mantener el proyecto académico, simple y mantenible.
No agregar autenticación compleja, websockets, colas, service discovery ni infraestructura enterprise salvo que se solicite explícitamente.
