import { isPostId } from "./boardData.ts";

export function isPublicRoute(pathname: string): boolean {
    const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";
    if (["/", "/search", "/dojang", "/forgot-password"].includes(path)) return true;
    const postId = /^\/posts\/([^/]+)$/.exec(path)?.[1];
    return postId !== undefined && isPostId(postId);
}

export function getAuthRouteState(pathname: string, isLoading: boolean, error: string | null): "ready" | "loading" | "error" {
    if (isPublicRoute(pathname)) return "ready";
    if (isLoading) return "loading";
    // Password recovery can continue even when loading the member profile failed.
    if (error && pathname !== "/reset-password") return "error";
    return "ready";
}

export function getLoginReturnTo(requestedPath: unknown): string {
    if (typeof requestedPath !== "string") return "/";
    if (["/dojang", "/home", "/chats", "/me", "/me/edit", "/posts/new"].includes(requestedPath)) return requestedPath;
    const detailId = /^\/posts\/([^/]+)(?:\/edit)?$/.exec(requestedPath)?.[1];
    return detailId && isPostId(detailId) ? requestedPath : "/";
}
