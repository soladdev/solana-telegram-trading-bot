import { ReferralHistorySchema } from "../models";
import { createRepository } from "../shared/database/base.repository";

const baseRepo = createRepository(ReferralHistorySchema);

export const ReferralHistoryControler = {
  ...baseRepo,

  create: async (props: Record<string, unknown>) => {
    try {
      return await ReferralHistorySchema.create(props);
    } catch (err) {
      console.log(err);
    }
  },
};
