import { z } from "zod";
import { config } from "../config.js";
import { HttpError } from "../http-error.js";
import type { Weather } from "./types.js";

const BASE_URL =
  "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline";

const responseSchema = z.object({
  resolvedAddress: z.string(),
  currentConditions: z.object({
    temp: z.number(),
    humidity: z.number(),
    conditions: z.string(),
  }),
});

export async function fetchWeather(city: string): Promise<Weather> {
  const url = new URL(`${BASE_URL}/${encodeURIComponent(city)}`);
  url.search = new URLSearchParams({
    unitGroup: "metric",
    include: "current",
    contentType: "json",
    key: config.VISUAL_CROSSING_API_KEY,
  }).toString();

  let response: Response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(config.VISUAL_CROSSING_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new HttpError(
        504,
        "UPSTREAM_TIMEOUT",
        "Nhà cung cấp phản hồi quá chậm",
      );
    }
    throw new HttpError(
      502,
      "UPSTREAM_ERROR",
      "Không kết nối được nhà cung cấp",
    );
  }

  if (response.status === 400) {
    throw new HttpError(404, "CITY_NOT_FOUND", "Không tìm thấy thành phố");
  }
  if (!response.ok) {
    throw new HttpError(502, "UPSTREAM_ERROR", "Nhà cung cấp trả về lỗi");
  }

  const parsed = responseSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new HttpError(
      502,
      "UPSTREAM_ERROR",
      "Dữ liệu nhà cung cấp không đúng dạng",
    );
  }

  const { resolvedAddress, currentConditions } = parsed.data;
  return {
    city: resolvedAddress,
    temperatureC: currentConditions.temp,
    humidity: currentConditions.humidity,
    description: currentConditions.conditions,
  };
}
