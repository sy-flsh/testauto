import { Prisma } from "@prisma/client";
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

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

  console.error(error);
  res.status(500).json({
    error: "InternalServerError",
    message: "서버 오류가 발생했습니다."
  });
};
