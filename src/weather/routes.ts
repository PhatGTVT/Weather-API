import { Router } from "express";
import { z } from "zod";
import { getWeather } from "./service.js";

const citySchema = z
  .string()
  .trim()
  .min(1, "Tên thành phố không được rỗng")
  .max(100, "Tên thành phố tối đa 100 ký tự");

export const weatherRouter = Router();

weatherRouter.get("/:city", async (req, res) => {
  const parsed = citySchema.safeParse(req.params.city);
  if (!parsed.success) {
    res.status(400).json({
      error: {
        code: "INVALID_CITY",
        message: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ",
      },
    });
    return;
  }

  const { weather, cache } = await getWeather(parsed.data);
  res.set("X-Cache", cache).json(weather);
});
