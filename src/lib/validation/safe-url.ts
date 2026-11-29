import { z } from "zod";

const BLOCKED_HOSTS =
  /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|169\.254\.|::1|\[::1\])/i;

/** 只接受 http/https 的绝对地址，挡掉 javascript: / data: / file: 之类 */
export function isHttpUrl(value: string): boolean {
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** 抓取外部站点用：额外拒绝内网与云元数据地址 */
export function isPublicHttpUrl(value: string): boolean {
  if (!isHttpUrl(value)) return false;
  try {
    const host = new URL(value).hostname;
    return !BLOCKED_HOSTS.test(host);
  } catch {
    return false;
  }
}

export const httpUrlSchema = z
  .string()
  .url()
  .refine(isHttpUrl, "只支持 http/https 链接");

export const optionalHttpUrlSchema = z
  .union([z.literal(""), httpUrlSchema])
  .optional();
