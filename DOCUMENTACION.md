# Documentacion del Proyecto TecMarket

## 1. Presentacion

TecMarket es un marketplace universitario para compra y venta de productos entre estudiantes. Su objetivo es permitir registrar usuarios, iniciar sesion, publicar productos, consultar productos y filtrarlos por categoria de forma simple.

El proyecto esta construido con frontend web, API Gateway y microservicios:

```text
frontend/                  Cliente HTML, CSS y JavaScript
backend/                   API Gateway REST y GraphQL
microservices/
  product-service/         Microservicio de productos y categorias
  user-service/            Microservicio de usuarios y autenticacion
```

El frontend siempre se comunica con el API Gateway. Los microservicios no son consumidos directamente por el navegador.

## 2. Stack Tecnologico

Frontend:

- HTML5
- CSS3
- JavaScript Vanilla ES6+

Backend, gateway y microservicios:

- Node.js
- Express
- Apollo Server
- GraphQL
- Axios
- Mongoose

Base de datos:

- MongoDB

Herramientas:

- pnpm
- Docker
- Docker Compose

## 3. Arquitectura

La aplicacion usa una arquitectura sencilla de microservicios con un API Gateway.

```text
Navegador
  -> Frontend http://localhost:3001
  -> API Gateway http://localhost:3000
       -> Product Service http://localhost:3002
       -> User Service http://localhost:3003
            -> MongoDB
```

### API Gateway

Ubicacion:

```text
backend/
```

Responsabilidades:

- Exponer la API publica REST.
- Exponer GraphQL en `/graphql`.
- Validar JWT en rutas protegidas.
- Reenviar peticiones a los microservicios.
- No acceder directamente a MongoDB.

### Product Service

Ubicacion:

```text
microservices/product-service/
```

Responsabilidades:

- Crear, editar, eliminar y consultar productos.
- Consultar categorias permitidas.
- Validar JWT en operaciones de escritura.
- Acceder a la coleccion `products`.

### User Service

Ubicacion:

```text
microservices/user-service/
```

Responsabilidades:

- Registrar usuarios.
- Iniciar sesion.
- Generar JWT.
- Consultar usuarios.
- Validar JWT en consultas protegidas.
- Acceder a la coleccion `users`.

## 4. Estructura del Proyecto

```text
RuizCampos/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── graphql/
│   │   ├── resolvers/
│   │   ├── schemas/
│   │   └── typeDefs/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   └── server.js
├── microservices/
│   ├── product-service/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── data/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.js
│   └── user-service/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── server.js
├── frontend/
│   ├── assets/
│   ├── css/
│   ├── js/
│   │   └── api/
│   ├── pages/
│   └── index.html
├── docker-compose.yml
├── Dockerfile
├── package.json
└── pnpm-workspace.yaml
```

## 5. Variables de Entorno

Archivo:

```text
.env
```

Variables principales:

```env
PORT=3000
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/database
GRAPHQL_PATH=/graphql
LOG_LEVEL=info
INSTITUTIONAL_DOMAIN=@ittepic.edu.mx

PRODUCT_SERVICE_PORT=3002
USER_SERVICE_PORT=3003
PRODUCT_SERVICE_URL=http://localhost:3002
USER_SERVICE_URL=http://localhost:3003

JWT_SECRET=tecmarket-dev-secret
JWT_EXPIRES_IN_SECONDS=86400
```

Notas:

- `PORT` corresponde al API Gateway.
- `PRODUCT_SERVICE_PORT` corresponde al microservicio de productos.
- `USER_SERVICE_PORT` corresponde al microservicio de usuarios.
- `JWT_SECRET` debe cambiarse por un valor seguro fuera de desarrollo.
- `JWT_EXPIRES_IN_SECONDS=86400` equivale a 24 horas.

## 6. Comandos

Instalar dependencias:

```bash
pnpm install
```

Levantar todo el proyecto:

```bash
pnpm run dev
```

Este comando inicia:

```text
API Gateway      -> http://localhost:3000
Frontend         -> http://localhost:3001
Product Service  -> http://localhost:3002
User Service     -> http://localhost:3003
```

Levantar procesos por separado:

```bash
pnpm run dev:backend
pnpm run dev:frontend
pnpm run dev:products
pnpm run dev:users
```

Levantar con Docker:

```bash
docker compose up --build
```

Detener contenedores:

```bash
docker compose down
```

## 7. Frontend

El frontend esta en:

```text
frontend/
```

Vistas principales:

```text
frontend/pages/auth/login/
frontend/pages/auth/register/
frontend/pages/layout/
frontend/pages/publicarProducto/
frontend/pages/detalleProducto/
```

### Comunicacion con el Gateway

Autenticacion REST:

```text
frontend/js/api/authService.js
```

Productos por GraphQL:

```text
frontend/js/api/productService.js
```

El frontend usa:

```text
http://localhost:3000
```

como base del API Gateway.

### Almacenamiento de Sesion

Cuando el login o registro son exitosos, el frontend guarda:

```text
localStorage.usuario
localStorage.token
```

El token se envia en peticiones GraphQL mediante:

```http
Authorization: Bearer <token>
```

## 8. Autenticacion con JWT

La autenticacion se maneja con JWT firmado con HMAC SHA-256.

No se usa una dependencia externa como `jsonwebtoken`; la firma y verificacion se implementan con `crypto`.

Archivos principales:

```text
backend/services/jwt-service.js
backend/middleware/auth.js
microservices/user-service/services/jwt-service.js
microservices/user-service/middleware/auth.js
microservices/product-service/services/jwt-service.js
microservices/product-service/middleware/auth.js
```

### Flujo de Registro

```text
Frontend
  -> POST /register
  -> API Gateway
  -> User Service
  -> MongoDB
  -> JWT
  -> Frontend guarda usuario y token
```

Respuesta esperada:

```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "usuario": {
    "id": "...",
    "nombre": "Alumno",
    "email": "alumno@ittepic.edu.mx",
    "numeroControl": "..."
  },
  "token": "..."
}
```

### Flujo de Login

```text
Frontend
  -> POST /login
  -> API Gateway
  -> User Service
  -> valida credenciales
  -> genera JWT
  -> Frontend guarda usuario y token
```

### Rutas Protegidas

Requieren:

```http
Authorization: Bearer <token>
```

Operaciones protegidas:

- Crear producto.
- Editar producto.
- Eliminar producto.
- Consultar usuarios.

Consultas publicas:

- Listar productos.
- Ver detalle de producto.
- Listar categorias.

## 9. API Gateway

El gateway se encuentra en:

```text
backend/
```

### REST Publico

```text
GET  /health
POST /register
POST /login
GET  /products
GET  /products/:id
```

### REST Protegido

```text
POST   /products
PUT    /products/:id
DELETE /products/:id
```

### GraphQL

Endpoint:

```text
POST /graphql
```

El gateway crea el contexto GraphQL leyendo el token del header `Authorization`.

## 10. Product Service

El microservicio de productos corre en:

```text
http://localhost:3002
```

### Endpoints

```text
GET    /health
GET    /categories
GET    /products
GET    /products/:id
POST   /products
PUT    /products/:id
DELETE /products/:id
```

Las rutas `POST`, `PUT` y `DELETE` requieren JWT.

### Categorias Permitidas

Archivo:

```text
microservices/product-service/data/categories.js
```

Categorias:

```text
Laptops
Celulares
Libros
Ropa
Accesorios
```

### Modelo Product

Archivo:

```text
microservices/product-service/models/product-model.js
```

Campos principales:

- `nombre`
- `descripcion`
- `precio`
- `categoria`
- `vendedor`
- `vendedorId`
- `estado`
- `ubicacion`
- `fotos`
- `createdAt`
- `updatedAt`

## 11. User Service

El microservicio de usuarios corre en:

```text
http://localhost:3003
```

### Endpoints

```text
GET  /health
POST /register
POST /login
GET  /users
GET  /users/:id
```

Las rutas `GET /users` y `GET /users/:id` requieren JWT.

### Modelo User

Archivo:

```text
microservices/user-service/models/user-model.js
```

Campos principales:

- `nombre`
- `email`
- `numeroControl`
- `password`
- `createdAt`
- `updatedAt`

El password se guarda como hash SHA-256 para mantener el proyecto simple.

## 12. GraphQL

GraphQL vive en el API Gateway:

```text
backend/graphql/
```

Endpoint:

```text
http://localhost:3000/graphql
```

### Queries

```graphql
type Query {
  products(filters: ProductFiltersInput): [Producto]
  product(id: ID!): Producto
  categories: [String]
  searchProducts(search: String!): [Producto]
  favoriteProducts(userId: ID!): [Producto]
  userProducts(userId: ID!): [Producto]
  users: [Usuario]
  userId(id: ID!): Usuario
}
```

### Mutations

```graphql
type Mutation {
  createProduct(input: CreateProductInput!): Producto
  updateProduct(id: ID!, input: UpdateProductInput!): Producto
  deleteProduct(id: ID!, input: DeleteProductInput!): Producto
}
```

Las mutaciones de productos requieren JWT. El `vendedorId` se toma del token para evitar confiar en datos enviados por el cliente.

## 13. MongoDB

MongoDB se usa desde los microservicios, no desde el gateway.

Conexiones:

```text
microservices/product-service/config/database.js
microservices/user-service/config/database.js
```

Colecciones principales:

- `products`
- `users`

Ambos servicios leen `MONGODB_URI` desde `.env`.

## 14. Docker

El `Dockerfile` instala dependencias y ejecuta:

```bash
pnpm run dev
```

Puertos expuestos:

```text
3000 API Gateway
3001 Frontend
3002 Product Service
3003 User Service
```

El archivo `docker-compose.yml` publica estos puertos y carga las variables desde `.env`.

Si se ejecuta Docker y tambien se intenta ejecutar `pnpm run dev` localmente, puede aparecer:

```text
EADDRINUSE: address already in use :::3000
```

Solucion:

```bash
docker compose down
pnpm run dev
```

## 15. Flujos Principales

### Consulta de Productos

```text
Frontend
  -> POST /graphql
  -> API Gateway
  -> Product Service
  -> MongoDB
```

### Publicacion de Producto

```text
Frontend envia GraphQL mutation con Authorization Bearer
  -> API Gateway valida JWT
  -> Gateway reenvia token al Product Service
  -> Product Service valida JWT
  -> Product Service guarda producto con vendedorId del token
  -> MongoDB
```

### Login

```text
Frontend
  -> POST /login
  -> API Gateway
  -> User Service
  -> MongoDB
  -> JWT
  -> Frontend guarda token
```

## 16. Alcance Actual

Implementado:

- Registro de usuarios.
- Inicio de sesion.
- JWT.
- API Gateway.
- Microservicio de productos.
- Microservicio de usuarios.
- Publicacion de productos.
- Edicion y eliminacion de productos por propietario.
- Consulta y busqueda de productos.
- Categorias permitidas.
- REST y GraphQL.
- MongoDB con Mongoose.
- Ejecucion local con pnpm.
- Ejecucion con Docker Compose.

No implementado:

- Roles avanzados.
- Refresh tokens.
- Recuperacion de contrasena.
- Pasarela de pagos.
- Chat.
- WebSockets.
- Service discovery.
- Colas de mensajes.

## Conclusion

TecMarket mantiene un alcance academico y simple, pero ahora separa responsabilidades con un API Gateway y dos microservicios. El gateway concentra la entrada publica, los microservicios manejan su dominio y JWT protege las operaciones que modifican datos o consultan informacion sensible.
