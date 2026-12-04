import { toProfileDTO } from '../repositories/userRepository.js';

export function createProfileService({ userRepo }) {
  return {
    getProfile(user) {
      return toProfileDTO(user);
    },

    updateProfile(userId, patch) {
      const updated = userRepo.updateProfile(userId, patch);
      return toProfileDTO(updated);
    },
  };
}
