import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";
import logger from "./utils/logger.js";
import router from "./routes/index.route.js";
import { ApiResponse } from "./utils/ApiResponse.js";
import { errorHandler } from "./middlewares/error.middleware.js";
const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true
}))

app.use(express.json({ limit: "20kb" }))
app.use(express.urlencoded({ extended: true, limit: "20kb" }))
app.use(express.static("public"))
app.use(cookieParser())


// rate limiter middleware
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
  standardHeaders: 'draft-8', // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
  ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
  message: { statusCode: 429, success: false, message: "Too many requests, please try again later." },
})

// Apply the rate limiting middleware to all requests.
// app.use(limiter)


const morganFormat = ":method :url :status :response-time ms";
//logging middleware
app.use(
  morgan(morganFormat, {
    stream: {
      write: (message) => {
        const logObject = {
          method: message.split(" ")[0],
          url: message.split(" ")[1],
          status: message.split(" ")[2],
          responseTime: message.split(" ")[3],
        };
        logger.info(JSON.stringify(logObject));
      },
    },
  })
);

//all routes
app.use('/api/v1', router)
//404 handler
app.use((req, res, next) => {
  const path = req.originalUrl.split('/')[3]; // Extract the path after /api/v1/
  return res.status(404).json(new ApiResponse(404, {}, `The route api/v1/${path} could not be found.`));
});
// Global error handler
app.use(errorHandler);

export { app }