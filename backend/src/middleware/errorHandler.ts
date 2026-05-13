import { Prisma } from "@prisma/client";
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { HttpError } from "../utils/httpError";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      error: "ValidationError",
      message: "요청 값이 올바르지 않습니다.",
      details: error.flatten()
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      res.status(404).json({
        error: "NotFound",
        message: "요청한 리소스를 찾을 수 없습니다."
      });
      return;
    }

    if (error.code === "P2002") {
      res.status(409).json({
        error: "Conflict",
        message: "이미 존재하는 데이터입니다."
      });
      return;
    }
  }

  if (error instanceof HttpError) {
    res.status(error.statusCode).json({
      error: error.errorCode,
      message: error.message,
      details: error.details
    });
    return;
  }

  if (
    error &&
    typeof error === "object" &&
    "statusCode" in error &&
    typeof (error as { statusCode?: unknown }).statusCode === "number"
  ) {
    const customError = error as {
      statusCode: number;
      errorCode?: string;
      message?: string;
      details?: unknown;
    };

    res.status(customError.statusCode).json({
      error: customError.errorCode ?? "Error",
      message: customError.message ?? "요청 처리에 실패했습니다.",
      details: customError.details
    });
    return;
  }

  console.error(error);
  res.status(500).json({
    error: "InternalServerError",
    message: "서버 오류가 발생했습니다."
  });
};
