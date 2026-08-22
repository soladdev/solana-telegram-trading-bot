import { TokenSchema } from "../models/index";
import { createRepository } from "../shared/database/base.repository";

const baseRepo = createRepository(TokenSchema, {
  findOneSort: { updatedAt: -1 },
  findLastOneSort: { creation_ts: 1 },
});

export const RaydiumTokenService = {
  ...baseRepo,

  create: async (props: Record<string, unknown>) => {
    try {
      const existing = await TokenSchema.findOne({ poolId: props.poolId });
      if (existing == null) {
        return await TokenSchema.create(props);
      }
    } catch (err) {
      console.log(err);
    }
  },
};
