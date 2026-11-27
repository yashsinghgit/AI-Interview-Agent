const express = require("express");

const cors = require("cors");
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const interviewRoutes = require("./routes/interview.routes");
const aiRoutes = require("./routes/ai.routes");
const errorMiddleware = require("./middleware/error.middleware");
const connectDB = require("./db/db");

const app = express();

// Trust reverse proxies (Vercel, Cloudflare, AWS ELB) to correctly populate req.ip from X-Forwarded-For
app.set("trust proxy", 1);

const isDev = process.env.NODE_ENV !== "production";

const allowedOrigins = new Set([
	"https://ai-interview-agent-omega-eight.vercel.app",
	"https://www.ai-interview-agent-omega-eight.vercel.app",
	"http://localhost:5173",
	"http://127.0.0.1:5173",
]);

if (process.env.CLIENT_URL) {
	allowedOrigins.add(process.env.CLIENT_URL.trim().replace(/\/+$/, ""));
}

const corsOptions = {
	origin: (origin, callback) => {
		if (!origin) return callback(null, true);

		const cleanOrigin = origin.replace(/\/+$/, "");
		if (
			allowedOrigins.has(cleanOrigin) ||
			(isDev && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(cleanOrigin))
		) {
			return callback(null, true);
		}

		console.warn(`[CORS] Blocked request from origin: ${origin}`);
		return callback(new Error(`Origin ${origin} is not allowed by CORS`));
	},
	credentials: true,
	methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
	allowedHeaders: ["Content-Type", "Authorization"],
};

// CORS
app.use(cors(corsOptions));

// Limit JSON payload to 1MB to prevent memory exhaustion and DoS
app.use(express.json({ limit: "1mb" }));

app.use(async (req, res, next) => {
	try {
		await connectDB();
		next();
	} catch (error) {
		next(error);
	}
});

app.get("/", (req, res) => {
	res.status(200).json({
		status: "ok",
		message: "Welcome to AI interview API",
	});
});

app.use("/", authRoutes);
app.use("/", userRoutes);
app.use("/", interviewRoutes);
app.use("/", aiRoutes);

app.use(errorMiddleware);

module.exports = app;