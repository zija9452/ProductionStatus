import { bigint, boolean, integer, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const userKind = pgEnum("user_kind", ["customer", "staff"]);
export const roleEnum = pgEnum("role", [
  "customer", "admin", "incharge", "designer", "checker", "printing", "transfer", "cutting", "stitching", "finishing", "packing",
  // Takes the test print photos on a phone and sends them to Admin (owner 2026-11-11).
  "camera",
  // After Cutting / after Packed (owner 2026-11-12).
  "received", "shipment",
  // Adds the pictures to saved shipments (owner 2026-11-23).
  "shipment_photos",
]);
export const departmentEnum = pgEnum("department", ["mockup", "filing"]);
export const userStatus = pgEnum("user_status", ["active", "disabled"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
};

/** Better Auth user + J&S fields. Staff use a placeholder email (see auth-rules.ts staffEmail). */
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  username: text("username").unique(),
  displayUsername: text("display_username"),
  kind: userKind("kind").notNull().default("customer"),
  roles: roleEnum("roles").array().notNull().default(["customer"]),
  department: departmentEnum("department"),
  /**
   * With the "admin" role (owner 2026-12-11): Super Admin, who also has Administration. An Admin without it has every
   * other Admin page and only Administration's Product pages. The order work is the same for both.
   */
  superAdmin: boolean("super_admin").notNull().default(false),
  status: userStatus("status").notNull().default("active"),
  mustChangePassword: boolean("must_change_password").notNull().default(false),
  /** Optional real email for staff (login is by username). */
  contactEmail: text("contact_email"),
  /**
   * Staff only: AES-GCM encrypted copy of the password so Admin can view it (owner decision 2026-10-20).
   * Login still uses the hash in `account.password`. Never set for customers.
   */
  passwordEnc: text("password_enc"),
  ...timestamps,
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  ...timestamps,
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  ...timestamps,
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ...timestamps,
});

export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});
