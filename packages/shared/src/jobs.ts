import { UploadFileType } from "./enums";

export interface TenderAnalysisJobPayload {
  tenderId: string;
}

export interface OrgTenderScoringJobPayload {
  orgId: string;
  tenderId: string;
}

export interface OrgUploadParsingJobPayload {
  uploadId: string;
  orgId: string;
  fileType: UploadFileType;
  filePath: string;
}

export interface NotificationDispatchJobPayload {
  notificationId: string;
}

