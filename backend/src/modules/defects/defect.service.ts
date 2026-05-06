import { defectRepository } from "./defect.repository";

export const defectService = {
  listByProject: defectRepository.listByProject,
  findById: defectRepository.findById,
  create: defectRepository.create,
  update: defectRepository.update,
  delete: defectRepository.delete
};
