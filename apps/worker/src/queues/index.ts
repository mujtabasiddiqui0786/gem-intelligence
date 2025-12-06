import { Worker } from "bullmq";
import { QueueName } from "@gem/shared";
import { env } from "../config/env.js";
import { handleTenderAnalysis } from "../jobs/tenderAnalysis.js";
import { handleTenderScoring } from "../jobs/tenderScoring.js";
import { handleUploadParsing } from "../jobs/uploadParsing.js";
import { handleNotificationDispatch } from "../jobs/notificationDispatch.js";

const connection = { url: env.REDIS_URL };
const baseOpts = { connection, prefix: env.QUEUE_PREFIX };

export const workers = [
  new Worker(QueueName.TENDER_AI_ANALYSIS, handleTenderAnalysis, baseOpts),
  new Worker(QueueName.ORG_TENDER_SCORING, handleTenderScoring, baseOpts),
  new Worker(QueueName.ORG_UPLOAD_PARSING, handleUploadParsing, baseOpts),
  new Worker(QueueName.NOTIFICATION_DISPATCH, handleNotificationDispatch, baseOpts)
];

