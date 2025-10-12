// /lib/auth.ts
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret");

export type UserJwt = {
  sub: string;
  role: "admin" | "principal";
  first_name?: string;
  last_name?: string;
};

export async function verifyJwt(token: string): Promise<UserJwt | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as UserJwt;
  } catch {
    return null;
  }
}
