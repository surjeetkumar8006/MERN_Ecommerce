import { Redis } from "ioredis";
import dotenv from "dotenv";
import path from "path";

// Load env explicitly
dotenv.config({ path: path.resolve("./backend/.env") });

const redisUrl = process.env.UPSTASH_REDIS_URL;

if (!redisUrl) {
  throw new Error("UPSTASH_REDIS_URL environment variable is not set");
}

const redis = new Redis(redisUrl);
export default redis;
