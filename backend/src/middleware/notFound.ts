import type { RequestHandler } from "express";

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({
    error: "NotFound",
    message: `${req.method} ${req.originalUrl} 라우트를 찾을 수 없습니다.`
  });
};
