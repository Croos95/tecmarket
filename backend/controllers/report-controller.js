export async function createReport(req, res) {
  const { productId, reason, description } = req.body;

  if (!productId || !reason) {
    res.status(400).json({
      success: false,
      message: "productId y reason son obligatorios",
    });
    return;
  }

  res.status(201).json({
    success: true,
    message: "Reporte recibido",
    data: {
      productId,
      reason,
      description: description || "",
    },
  });
}
