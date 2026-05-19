export async function uploadFile(req, res) {
  res.status(501).json({
    success: false,
    message: "Upload pendiente de implementar. Se requiere definir si se usara multipart/form-data o URLs externas.",
  });
}
