import { createHash, randomBytes } from "node:crypto"

export function createPkce() {
  const verifier = randomBytes(32).toString("base64url")
  const challenge = createHash("sha256").update(verifier).digest("base64url")
  const state = randomBytes(16).toString("hex")
  return { verifier, challenge, state }
}
