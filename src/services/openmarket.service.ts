import { OpenMarketSchema } from "../models/index";
import { createRepository } from "../shared/database/base.repository";

export const OpenMarketService = createRepository(OpenMarketSchema, {
  findOneSort: { updatedAt: -1 },
});
