import { testRunRepository } from "./testRun.repository";

export const testRunService = {
  listByProject: testRunRepository.listByProject,
  findById: testRunRepository.findById,
  create: testRunRepository.create,
  update: testRunRepository.update,
  delete: testRunRepository.delete,
  createResult: testRunRepository.createResult,
  updateResult: testRunRepository.updateResult,
  deleteResult: testRunRepository.deleteResult
};
