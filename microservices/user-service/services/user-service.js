import mongoose from "mongoose";
import { env } from "../config/env.js";
import { User } from "../models/user-model.js";
import { signToken } from "./jwt-service.js";
import { hashPassword } from "./password-service.js";

function toPublicUser(user) {
  if (!user) return null;

  return {
    id: user._id.toString(),
    nombre: user.nombre,
    email: user.email,
    numeroControl: user.numeroControl,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function isInstitutionalEmail(email) {
  return email.toLowerCase().endsWith(env.institutionalDomain);
}

function createAuthResponse(success, message, user) {
  const publicUser = toPublicUser(user);

  return {
    success,
    message,
    usuario: publicUser,
    token: publicUser
      ? signToken({
          id: publicUser.id.toString(),
          nombre: publicUser.nombre,
          email: publicUser.email,
        })
      : null,
  };
}

export async function getUsers() {
  const users = await User.find().sort({ createdAt: -1 });
  return users.map(toPublicUser);
}

export async function getUserById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  const user = await User.findById(id);
  return toPublicUser(user);
}

export async function registerUser({ nombre, email, numeroControl, password }) {
  if (!nombre || !email || !password) {
    return {
      success: false,
      message: "nombre, email y password son obligatorios",
      usuario: null,
      token: null,
    };
  }

  if (!isInstitutionalEmail(email)) {
    return {
      success: false,
      message: `Solo se permite el dominio ${env.institutionalDomain}`,
      usuario: null,
      token: null,
    };
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });

  if (existingUser) {
    return {
      success: false,
      message: "El correo electronico ya esta registrado",
      usuario: null,
      token: null,
    };
  }

  const user = new User({
    nombre,
    email,
    numeroControl: numeroControl || null,
    password: hashPassword(password),
  });

  await user.save();

  return createAuthResponse(true, "Usuario registrado exitosamente", user);
}

export async function loginUser({ email, password }) {
  if (!email || !password) {
    return {
      success: false,
      message: "email y password son obligatorios",
      usuario: null,
      token: null,
    };
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user || user.password !== hashPassword(password)) {
    return {
      success: false,
      message: "Correo electronico o contrasena invalidos",
      usuario: null,
      token: null,
    };
  }

  return createAuthResponse(true, "Login exitoso", user);
}
