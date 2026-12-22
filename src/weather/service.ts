import { redis } from "../cache/redis.js";
import { config } from "../config.js";
import type { Weather } from "./types.js";
import { fetchWeather } from "./visual-crossing.js";

export type WeatherResult = {
  weather: Weather;
  cache: "HIT" | "MISS";
};

export async function getWeather(city: string): Promise<WeatherResult> {
  const key = `weather:${city.normalize("NFC").toLowerCase()}`;

  try {
    const cached = await redis.get(key);
    if (cached) {
      return { weather: JSON.parse(cached) as Weather, cache: "HIT" };
    }
  } catch (error) {
    console.error("Không đọc được cache:", error);
  }

  const weather = await fetchWeather(city);

  try {
    await redis.set(
      key,
      JSON.stringify(weather),
      "EX",
      config.CACHE_TTL_SECONDS,
    );
  } catch (error) {
    console.error("Không ghi được cache:", error);
  }

  return { weather, cache: "MISS" };
}
