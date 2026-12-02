import { randomBytes } from "node:crypto";

export function createRequestReference() {
  return `TR-${randomBytes(8).toString("hex").toUpperCase()}`;
}
