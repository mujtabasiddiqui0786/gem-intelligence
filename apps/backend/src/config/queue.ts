import { Queue, QueueOptions } from "bullmq";
import { env } from "./env";
import { QueueName } from "@gem/shared";

const connection = { url: env.REDIS_URL };

const defaultOptions: QueueOptions = {
  connection,
  prefix: env.QUEUE_PREFIX
};

export const queues = {
  tenderAnalysis: new Queue(QueueName.TENDER_AI_ANALYSIS, defaultOptions),
  tenderScoring: new Queue(QueueName.ORG_TENDER_SCORING, defaultOptions),
  uploadParsing: new Queue(QueueName.ORG_UPLOAD_PARSING, defaultOptions),
  notificationDispatch: new Queue(QueueName.NOTIFICATION_DISPATCH, defaultOptions)
};

