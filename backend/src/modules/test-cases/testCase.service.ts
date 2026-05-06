import { testCaseRepository } from "./testCase.repository";

export const testCaseService = {
  listByProject: testCaseRepository.listByProject,
  findById: testCaseRepository.findById,
  create: testCaseRepository.create,
  update: testCaseRepository.update,
  delete: testCaseRepository.delete
};
