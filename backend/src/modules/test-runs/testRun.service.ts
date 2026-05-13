import { testRunRepository } from "./testRun.repository";

export const testRunService = {
  listByProject: testRunRepository.listByProject,
  findById: testRunRepository.findById,
  create: testRunRepository.create,
  update: testRunRepository.update,
  delete: testRunRepository.delete,
  createResult: testRunRepository.createResult,
  bulkAddResults: testRunRepository.bulkAddResults,
  updateResult: testRunRepository.updateResult,
  bulkUpdateResults: testRunRepository.bulkUpdateResults,
  bulkDeleteResults: testRunRepository.bulkDeleteResults,
  deleteResult: testRunRepository.deleteResult
};
