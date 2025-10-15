import { auth } from "./auth";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { pathname } = req.nextUrl;

  // Protect dashboard, screenings, and admin routes
  if (
    (pathname.startsWith("/dashboard") ||
      pathname.startsWith("/screenings") ||
      pathname.startsWith("/admin")) &&
    !isLoggedIn
  ) {
    return Response.redirect(new URL("/auth/signin", req.url));
  }
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
