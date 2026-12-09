import bcrypt from "bcryptjs";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { DatabaseConfigurationError } from "@/lib/mongodb";
import { createUser, findUserByEmail } from "@/lib/user-store";
import { loginSchema } from "@/lib/validations";

const providers: NextAuthOptions["providers"] = [
  CredentialsProvider({
    name: "Email and password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) return null;

      try {
        const user = await findUserByEmail(parsed.data.email, true);
        if (!user?.password || !(await bcrypt.compare(parsed.data.password, user.password))) {
          return null;
        }
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image ?? undefined,
          role: user.role,
        };
      } catch (error) {
        if (error instanceof DatabaseConfigurationError) {
          throw new Error("DatabaseNotConfigured");
        }
        throw error;
      }
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id;
        session.user.role = token.role ?? "USER";
      }
      return session;
    },
    async signIn({ user, account }) {
      if (account?.provider !== "google" || !user.email) return true;
      const existing = await findUserByEmail(user.email);
      if (!existing) {
        const created = await createUser({
          name: user.name ?? "NOVA customer",
          email: user.email,
          image: user.image,
          role: "USER",
        });
        user.id = created.id;
        user.role = created.role;
      } else {
        user.id = existing.id;
        user.role = existing.role;
      }
      return true;
    },
  },
};
