import { qualityActionRepository } from "./qualityAction.repository";

export const qualityActionService = {
  listByProject: qualityActionRepository.listByProject,
  findById: qualityActionRepository.findById,
  create: qualityActionRepository.create,
  update: qualityActionRepository.update,
  delete: qualityActionRepository.delete
};
