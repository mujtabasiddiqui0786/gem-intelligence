import request from "supertest";
import bcrypt from "bcryptjs";

jest.mock("../src/config/prisma.js", () => {
  const users: Record<string, any> = {};
  const orgs: Record<string, any> = {};

  return {
    prisma: {
      user: {
        findUnique: jest.fn(async ({ where }: any) => users[where.email] || null)
      },
      organisation: {
        create: jest.fn(async ({ data }: any) => {
          const userData = data.users.create;
          const userId = `user-${Object.keys(users).length + 1}`;
          const orgId = `org-${Object.keys(orgs).length + 1}`;
          const user = {
            id: userId,
            orgId,
            email: userData.email,
            name: userData.name,
            role: userData.role,
            passwordHash: userData.passwordHash,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          users[user.email] = user;
          const org = {
            id: orgId,
            name: data.name,
            plan: data.plan,
            createdAt: new Date(),
            updatedAt: new Date(),
            users: [user]
          };
          orgs[orgId] = org;
          return org;
        }),
        findUnique: jest.fn(async ({ where }: any) => orgs[where.id] || null)
      }
    }
  };
});

describe("auth routes flow", () => {
  let app: any;

  beforeAll(async () => {
    process.env.JWT_ACCESS_SECRET = "test-access";
    process.env.JWT_REFRESH_SECRET = "test-refresh";
    const imported = await import("../src/app.js");
    app = imported.default;
  });

  it("registers, logs in, and accesses a protected endpoint", async () => {
    const email = "test@example.com";
    const password = "Passw0rd!";

    const registerRes = await request(app)
      .post("/api/v1/auth/register")
      .send({ email, password, name: "Test User", organisationName: "Test Org" })
      .expect(200);

    expect(registerRes.body.success).toBe(true);
    expect(registerRes.body.data.tokens.accessToken).toBeDefined();

    const loginRes = await request(app).post("/api/v1/auth/login").send({ email, password }).expect(200);
    const accessToken = loginRes.body.data.tokens.accessToken;
    expect(accessToken).toBeDefined();
    expect(loginRes.headers["set-cookie"]).toBeDefined();

    const orgRes = await request(app).get("/api/v1/org").set("Authorization", `Bearer ${accessToken}`).expect(200);
    expect(orgRes.body.success).toBe(true);
    expect(orgRes.body.data.id).toBeDefined();
  });

  it("rejects invalid password", async () => {
    const email = "invalid@example.com";
    const hash = await bcrypt.hash("Correct123!", 10);
    const prismaModule: any = await import("../src/config/prisma.js");
    prismaModule.prisma.user.findUnique = jest.fn(async ({ where }: any) =>
      where.email === email
        ? {
            id: "u-1",
            orgId: "o-1",
            email,
            name: "User",
            role: "OWNER",
            passwordHash: hash,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        : null
    );

    const res = await request(app).post("/api/v1/auth/login").send({ email, password: "Wrong!" }).expect(401);
    expect(res.body.success).toBe(false);
  });

  it("rejects invalid refresh token", async () => {
    const res = await request(app).post("/api/v1/auth/refresh").send({ refreshToken: "bad" }).expect(401);
    expect(res.body.success).toBe(false);
  });
});

