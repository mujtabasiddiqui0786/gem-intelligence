import { z } from "zod";
import { UploadFileType } from "./enums";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  organisationName: z.string().min(1),
  role: z.string().optional()
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const tenderFilterSchema = z.object({
  q: z.string().optional(),
  categoryCode: z.string().optional(),
  location: z.string().optional(),
  buyerId: z.string().optional(),
  minValue: z.coerce.number().optional(),
  maxValue: z.coerce.number().optional(),
  status: z.string().optional(),
  closingBefore: z.string().optional(),
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional()
});

export const uploadRequestSchema = z.object({
  fileType: z.nativeEnum(UploadFileType),
  fileName: z.string().optional()
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type TenderFilterInput = z.infer<typeof tenderFilterSchema>;
export type UploadRequestInput = z.infer<typeof uploadRequestSchema>;

