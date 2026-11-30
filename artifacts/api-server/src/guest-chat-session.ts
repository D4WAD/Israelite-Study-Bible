import session from "express-session";
import connectPg from "connect-pg-simple";

// This cookie scopes anonymous Bible AI only. It is never an auth credential
// and cannot populate req.dbUser or authorize an account endpoint.
export function guestChatSession() {
  const PgStore = connectPg(session);
  return session({
    name: "isb.guest",
    secret: process.env.SESSION_SECRET!,
    store: new PgStore({ conString: process.env.DATABASE_URL, tableName: "sessions", createTableIfMissing: false }),
    resave: false, saveUninitialized: false,
    cookie: { secure: true, httpOnly: true, sameSite: "lax", maxAge: 7 * 86400_000 },
  });
}
