import { gql } from "apollo-server-express";

export const typeDefs = gql`
  input ProductFiltersInput {
    categoria: String
    vendedor: String
    vendedorId: String
    minPrecio: Float
    maxPrecio: Float
    search: String
  }

  input CreateProductInput {
    nombre: String!
    descripcion: String
    precio: Float!
    categoria: String!
    vendedor: String
    vendedorId: String
    estado: String
    ubicacion: String
    fotos: [String]
  }

  input UpdateProductInput {
    nombre: String!
    descripcion: String
    precio: Float!
    categoria: String!
    vendedor: String
    vendedorId: String!
    estado: String
    ubicacion: String
    fotos: [String]
  }

  input DeleteProductInput {
    vendedor: String
    vendedorId: String!
  }

  type Producto {
    id: ID!
    nombre: String!
    descripcion: String
    precio: Float!
    categoria: String!
    vendedor: String
    vendedorId: String
    estado: String
    ubicacion: String
    fotos: [String]
    createdAt: String
    updatedAt: String
  }

  type Usuario {
    id: ID!
    nombre: String!
    email: String!
    numeroControl: String
    createdAt: String
    updatedAt: String
  }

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

  type Mutation {
    createProduct(input: CreateProductInput!): Producto
    updateProduct(id: ID!, input: UpdateProductInput!): Producto
    deleteProduct(id: ID!, input: DeleteProductInput!): Producto
  }
`;
