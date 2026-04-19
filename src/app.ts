import express, { json, urlencoded } from "express";
import cookieParser from "cookie-parser";
import type { Express, Request, Response } from "express";
import axios from "axios";
import "dotenv/config";
import cors from "cors";

export const app: Express = express();

app.use(json());
app.use(urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

//test login

app.get("/test-login", (req: Request, res: Response) => {
  res.send(`
    <h2>Test Google Login</h2>
    <a href="/auth/google">
      <button>Login with Google</button>
    </a>
  `);
});


// GOOGLE LOGIN
app.get("/auth/google", (req: Request, res: Response) => {
  const base = "https://accounts.google.com/o/oauth2/v2/auth";

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "consent",
  });

  res.redirect(`${base}?${params.toString()}`);
});

// ------------------ CALLBACK ------------------
app.get("/auth/google/callback", async (req: Request, res: Response) => {
  const { code } = req.query as { code?: string };

  if (!code) {
    return res.status(400).send("No authorization code received");
  }

  try {
    const params = new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
      grant_type: "authorization_code",
    });

    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      params.toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
    );

    const { id_token, access_token } = tokenRes.data;

    const decoded = JSON.parse(
      Buffer.from(id_token.split(".")[1], "base64").toString(),
    );

    console.log("User Info:", decoded);

    res.cookie("id_token", id_token, { httpOnly: true });
    res.cookie("access_token", access_token, { httpOnly: true });

    return res.json({
      message: "Login successful",
      user: decoded,
    });
  } catch (err: any) {
    console.error("STATUS:", err.response?.status);
    console.error("ERROR DATA:", err.response?.data);

    return res.status(500).json({
      error: "Google login failed",
      details: err.response?.data || err.message,
    });
  }
});
