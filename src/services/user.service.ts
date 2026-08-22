import { UserSchema } from "../models/index";
import { createRepository } from "../shared/database/base.repository";

const baseRepo = createRepository(UserSchema, { excludeRetired: true });

export const UserService = {
  ...baseRepo,

  extractUniqueCode: (text: string): string | null => {
    const words = text.split(" ");
    return words.length > 1 ? words[1] : null;
  },

  extractPNLdata: (text: string): string | undefined => {
    const words = text.split(" ");
    if (words.length > 1 && words[1].endsWith("png")) {
      return words[1].replace("png", ".png");
    }
    return undefined;
  },
};
