import express, { type ErrorRequestHandler } from "express";
import { HttpError } from "./http-error.js";
import { weatherLimiter } from "./rate-limit.js";
import { weatherRouter } from "./weather/routes.js";

export const app = express();

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/weather", weatherLimiter, weatherRouter);

app.use((_req, res) => {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: "Không tìm thấy đường dẫn" },
  });
});

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res
      .status(err.status)
      .json({ error: { code: err.code, message: err.message } });
    return;
  }
  console.error(err);
  res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "Lỗi máy chủ" },
  });
};
app.use(errorHandler);
