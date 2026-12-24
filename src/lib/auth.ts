import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db("bloodbridge");

const normalizeUrl = (value: string | undefined) =>
  String(value || "").trim().replace(/\/+$/, "");

const authBaseUrl = normalizeUrl(
  process.env.BETTER_AUTH_URL || "http://localhost:3000"
);
const jwtIssuer = normalizeUrl(process.env.JWT_ISSUER || authBaseUrl);
const jwtAudience = process.env.JWT_AUDIENCE || "bloodbridge-api";

export const auth = betterAuth({
  baseURL: authBaseUrl,
  emailAndPassword: {
    enabled: true,
  },
  database: mongodbAdapter(db, {
    client,
  }),

  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "donor",
        input: false,
      },
      bloodGroup: {
        type: "string",
        required: false,
        input: true,
      },
      district: {
        type: "string",
        required: false,
        input: true,
      },
      upazila: {
        type: "string",
        required: false,
        input: true,
      },
      blocked: {
        type: "boolean",
        defaultValue: false,
        input: false,
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        issuer: jwtIssuer,
        audience: jwtAudience,
        expirationTime: "15m",
        // Keep role out of the JWT. Express loads the current role from MongoDB.
        definePayload: ({ user }) => ({
          name: user.name,
          email: user.email,
        }),
      },
    }),
  ],
});
