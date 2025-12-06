describe("auth tokens", () => {
  it("issues and verifies refresh tokens", async () => {
    process.env.JWT_ACCESS_SECRET = "test-access";
    process.env.JWT_REFRESH_SECRET = "test-refresh";
    const { issueTokens, verifyRefreshToken } = await import("../src/services/tokenService");
    const { UserRole } = await import("@gem/shared");

    const tokens = issueTokens("user1", "org1", UserRole.OWNER);
    expect(tokens.accessToken).toBeDefined();
    expect(tokens.refreshToken).toBeDefined();
    const payload = verifyRefreshToken(tokens.refreshToken);
    expect(payload.userId).toBe("user1");
    expect(payload.orgId).toBe("org1");
    expect(payload.role).toBe(UserRole.OWNER);
  });
});

