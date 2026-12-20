import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { PrismaClient } from "../generated/prisma/client.js";
import { admin, bearer, jwt } from "better-auth/plugins";

export function createAuth(prisma: PrismaClient) {
    const isProduction = process.env.NODE_ENV === "production";
    return betterAuth({

        appName: "Riva",
        baseURL: process.env.BETTER_AUTH_URL!,
        basePath: "/api/auth",
        secret: process.env.BETTER_AUTH_SECRET!,

        trustedOrigins: [
            "http://localhost:3001",
            "http://localhost:3000",
            "https://delivery-app-frontend-with-next-js.vercel.app"
        ],


        database: prismaAdapter(prisma, {
            provider: "mysql",
        }),


        user: {
            modelName: "user",
            fields: {
                name: "name",
                email: "email",
                emailVerified: "emailVerified",
                image: "image",
            },
            additionalFields: {
                role: {
                    type: "string",
                    required: false,
                    input: false,
                },
            },
        },


        emailAndPassword: {
            enabled: true,
            minPasswordLength: 6,
            maxPasswordLength: 128,
            autoSignIn: true
        },
        socialProviders: {
            google: {
                clientId: process.env.GOOGLE_CLIENT_ID!,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
                prompt: 'select_account'
            }
        },

        account: {
            encryptOAuthTokens: true,
            accountLinking: {
                enabled: true,
                trustedProviders: ["google"],
                allowDifferentEmails: false
            }
        },
        session: {
            expiresIn: 60 * 60 * 24 * 7,
            updateAge: 60 * 60 * 24
        },
        plugins: [
            jwt(),
            bearer(),
            admin({
                defaultRole: "user"
            })
        ],
        advanced: {
            database: {
                generateId: "uuid"
            },
            // useSecureCookies: isProduction,


            useSecureCookies: true,

            defaultCookieAttributes: {
                sameSite: "none",
                secure: true,
                httpOnly: true,
            },

            crossOriginCookies: {
                enabled: true,
            },
        }
    });
}


// export const auth = createAuth({} as PrismaClient);