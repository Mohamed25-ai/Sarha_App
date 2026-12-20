export const globalErrorHandling = (error, req, res, next) => {
    const isDev = process.env.NODE_ENV === "development";
  return res.status(error.cause?.status ?? 500).json({
    message: error.message ?? "Internal server error",
    error:error.cause?.error ?? {},
    ...(isDev&&{stack:error.stack}),
  });
};
