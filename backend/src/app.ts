import cors from "cors";
import express from "express";
import morgan from "morgan";
import { corsOrigins, env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";
import { activityEventRouter } from "./modules/activity-events/activityEvent.routes";
import { defectRouter } from "./modules/defects/defect.routes";
import { projectRouter } from "./modules/projects/project.routes";
import { qualityActionRouter } from "./modules/quality-actions/qualityAction.routes";
import { searchRouter } from "./modules/search/search.routes";
import { testCaseRouter } from "./modules/test-cases/testCase.routes";
import { testRunResultRouter } from "./modules/test-runs/testRunResult.routes";
import { testRunRouter } from "./modules/test-runs/testRun.routes";
import { workspaceRouter } from "./modules/workspaces/workspace.routes";

export const app = express();

const corsOptions = {
  origin(origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) {
    if (!origin) {
      callback(null, true);
      return;
    }

    if (corsOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(null, false);
  },
  credentials: false,
  optionsSuccessStatus: 204
};

app.options("*", cors(corsOptions));
app.use(
  cors(corsOptions)
);
app.use(express.json());
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

const apiRouter = express.Router();

apiRouter.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "testops-backend"
  });
});

apiRouter.use("/workspaces", workspaceRouter);
apiRouter.use("/projects", projectRouter);
apiRouter.use("/test-cases", testCaseRouter);
apiRouter.use("/test-runs", testRunRouter);
apiRouter.use("/test-run-results", testRunResultRouter);
apiRouter.use("/defects", defectRouter);
apiRouter.use("/quality-actions", qualityActionRouter);
apiRouter.use("/activity-events", activityEventRouter);
apiRouter.use("/search", searchRouter);

app.use(env.API_PREFIX, apiRouter);
app.use(notFound);
app.use(errorHandler);
