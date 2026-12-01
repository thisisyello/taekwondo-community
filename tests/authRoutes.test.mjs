import assert from "node:assert/strict";
import { test } from "node:test";
import { getAuthRouteState, getLoginReturnTo, isPublicRoute } from "../src/utils/authRoutes.ts";

test("public content does not wait for auth, while protected and callback routes do", () => {
    const id = "00000000-0000-0000-0000-000000000001";
    for (const path of ["/", "/search", "/search/", "/SEARCH", "/dojang", "/forgot-password", `/posts/${id}`, `/posts/${id}/`]) {
        assert.equal(isPublicRoute(path), true, path);
    }
    for (const path of ["/login", "/signup", "/auth/callback", "/reset-password", "/home", "/chats", "/me", "/me/edit", "/posts/new", "/posts/new/", "/posts/NEW", "/posts/%6eew", `/posts/${id}/edit`, "/unknown"]) {
        assert.equal(isPublicRoute(path), false, path);
    }
});

test("auth route boundary keeps public reads open and preserves recovery exceptions", () => {
    const post = "/posts/00000000-0000-0000-0000-000000000001";
    for (const path of ["/", "/search", "/dojang", "/forgot-password", post]) {
        assert.equal(getAuthRouteState(path, true, null), "ready");
        assert.equal(getAuthRouteState(path, false, "Profile unavailable"), "ready");
        assert.equal(getAuthRouteState(path, true, "Profile unavailable"), "ready");
    }
    for (const path of ["/login", "/signup", "/auth/callback", "/me", "/me/edit", "/home", "/chats", "/posts/new", `${post}/edit`, "/unknown"]) {
        assert.equal(getAuthRouteState(path, true, null), "loading");
        assert.equal(getAuthRouteState(path, true, "Profile unavailable"), "loading");
        assert.equal(getAuthRouteState(path, false, "Profile unavailable"), "error");
        assert.equal(getAuthRouteState(path, false, null), "ready");
    }
    assert.equal(getAuthRouteState("/reset-password", true, null), "loading");
    assert.equal(getAuthRouteState("/reset-password", false, "Profile unavailable"), "ready");
    assert.equal(getAuthRouteState("/reset-password", false, null), "ready");
});

test("login return paths accept only existing safe destinations", () => {
    const post = "/posts/00000000-0000-0000-0000-000000000001";
    for (const path of ["/dojang", "/home", "/chats", "/me", "/me/edit", "/posts/new", post, `${post}/edit`]) {
        assert.equal(getLoginReturnTo(path), path);
    }
    for (const path of [undefined, null, false, 123, {}, ["/me"], "https://example.com", "//example.com", "javascript:alert(1)", "/login", "/signup", "/auth/callback", "/reset-password", "/unknown", "/posts/not-a-uuid", "/me?next=outside", "/me/", `${post}/edit/`]) {
        assert.equal(getLoginReturnTo(path), "/");
    }
});
