import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middleware/error.js";
import authRoutes from "./modules/auth/routes.js";
import orgRoutes from "./modules/org/routes.js";
import tenderRoutes from "./modules/tenders/routes.js";
import buyerRoutes from "./modules/buyers/routes.js";
import uploadRoutes from "./modules/uploads/routes.js";
import orderRoutes from "./modules/orders/routes.js";
import notificationRoutes from "./modules/notifications/routes.js";
import documentRoutes from "./modules/documents/routes.js";
import adminRoutes from "./modules/admin/routes.js";

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json({ limit: "5mb" }));
app.use(cookieParser());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/org", orgRoutes);
app.use("/api/v1/tenders", tenderRoutes);
app.use("/api/v1/buyers", buyerRoutes);
app.use("/api/v1/uploads", uploadRoutes);
app.use("/api/v1/org/orders", orderRoutes);
app.use("/api/v1", notificationRoutes);
app.use("/api/v1/documents", documentRoutes);
app.use("/api/v1/admin", adminRoutes);

app.use(errorHandler);

export default app;

