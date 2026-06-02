import { InvalidType } from "../errors/InvalidType";
import { RequiredInDotEnv } from "../errors/RequiredInDotEnv";
import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT);
const DATABASE_URL = process.env.DATABASE_URL;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const CLUSTER_MODE = process.env.CLUSTER_MODE ?? "false";

if (!GEMINI_API_KEY) {
  throw new RequiredInDotEnv("GEMINI_API_KEY");
}

if (!DATABASE_URL) {
  throw new RequiredInDotEnv("DATABASE_URL");
}

if (isNaN(PORT)) {
  throw new InvalidType({ name: "PORT", type: "number" });
}

export const env = {
  PORT,
  DATABASE_URL,
  GEMINI_API_KEY,
  CLUSTER_MODE,
  clusterMode: CLUSTER_MODE === "true",
};
