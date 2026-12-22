import express, { type ErrorRequestHandler } from "express";
import { weatherRouter } from "./weather/routes.js";

export const app = express();

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/weather", weatherRouter);

app.use((_req, res) => {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: "Không tìm thấy đường dẫn" },
  });
});

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "Lỗi máy chủ" },
  });
};
app.use(errorHandler);
