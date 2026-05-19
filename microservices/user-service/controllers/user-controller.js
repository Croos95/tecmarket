import { getUserById, getUsers, loginUser, registerUser } from "../services/user-service.js";

export async function listUsers(req, res, next) {
  try {
    const users = await getUsers();
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
}

export async function showUser(req, res, next) {
  try {
    const user = await getUserById(req.params.id);

    if (!user) {
      res.status(404).json({ success: false, message: "Usuario no encontrado" });
      return;
    }

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function register(req, res, next) {
  try {
    const result = await registerUser(req.body);
    res.status(result.success ? 201 : 400).json(result);
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const result = await loginUser(req.body);
    res.status(result.success ? 200 : 401).json(result);
  } catch (error) {
    next(error);
  }
}
