import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import bcrypt from "bcryptjs";
import { connectToDatabase, DatabaseConfigurationError, isDatabaseConfigured } from "@/lib/mongodb";
import { User } from "@/models/User";

export type UserRole = "USER" | "ADMIN";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  password?: string;
  image?: string | null;
  role: UserRole;
}

const LOCAL_STORE_PATH =
  process.env.VERCEL || process.env.NODE_ENV === "production"
    ? path.join(os.tmpdir(), "nova-users.json")
    : path.join(process.cwd(), ".data", "users.json");
const DEFAULT_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@novahome.com").trim().toLowerCase();
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin@123456";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function shouldUseLocalFallback() {
  return !isDatabaseConfigured();
}

async function readLocalUsers(): Promise<StoredUser[]> {
  let users: StoredUser[] = [];
  try {
    const raw = await readFile(LOCAL_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    users = Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  if (!users.some((user) => user.role === "ADMIN")) {
    const adminUser: StoredUser = {
      id: randomUUID(),
      name: "NOVA Admin",
      email: DEFAULT_ADMIN_EMAIL,
      password: await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10),
      image: null,
      role: "ADMIN",
    };
    users.push(adminUser);
    await writeLocalUsers(users);
  }

  return users;
}

async function writeLocalUsers(users: StoredUser[]) {
  await mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  await writeFile(LOCAL_STORE_PATH, JSON.stringify(users, null, 2), "utf8");
}

export async function findUserByEmail(email: string, includePassword = false): Promise<StoredUser | null> {
  const normalized = normalizeEmail(email);

  if (shouldUseLocalFallback()) {
    const users = await readLocalUsers();
    const match = users.find((user) => normalizeEmail(user.email) === normalized);
    if (!match) return null;
    if (includePassword) return match;
    const { password: _password, ...safeUser } = match;
    void _password;
    return safeUser;
  }

  if (!isDatabaseConfigured()) throw new DatabaseConfigurationError();
  await connectToDatabase();

  const query = User.findOne({ email: normalized });
  if (includePassword) query.select("+password");
  const doc = await query.lean<{
    _id: { toString(): string };
    name: string;
    email: string;
    password?: string;
    image?: string | null;
    role?: UserRole;
  } | null>();

  if (!doc) return null;
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    ...(includePassword ? { password: doc.password } : {}),
    image: doc.image ?? null,
    role: doc.role ?? "USER",
  };
}

export async function createUser(input: {
  name: string;
  email: string;
  password?: string;
  image?: string | null;
  role?: UserRole;
}): Promise<StoredUser> {
  const normalizedEmail = normalizeEmail(input.email);
  const name = input.name.trim();
  const role: UserRole = input.role ?? "USER";

  if (shouldUseLocalFallback()) {
    const users = await readLocalUsers();
    if (users.some((user) => normalizeEmail(user.email) === normalizedEmail)) {
      throw new Error("DUPLICATE_EMAIL");
    }
    const created: StoredUser = {
      id: randomUUID(),
      name,
      email: normalizedEmail,
      password: input.password,
      image: input.image ?? null,
      role,
    };
    users.push(created);
    await writeLocalUsers(users);
    const { password: _password, ...safeUser } = created;
    void _password;
    return safeUser;
  }

  if (!isDatabaseConfigured()) throw new DatabaseConfigurationError();
  await connectToDatabase();

  const created = await User.create({
    name,
    email: normalizedEmail,
    password: input.password,
    image: input.image,
    role,
  });

  return {
    id: created._id.toString(),
    name: created.name,
    email: created.email,
    image: created.image ?? null,
    role: (created.role as UserRole) ?? "USER",
  };
}
