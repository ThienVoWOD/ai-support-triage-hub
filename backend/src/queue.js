import { Queue } from "bullmq";
import { config } from "./config.js";

export const triageQueue = new Queue("triage", {
  connection: { url: config.redisUrl },
});
