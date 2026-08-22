import { MsgLogSchema } from "../models/index";
import { createRepository } from "../shared/database/base.repository";

export const MsgLogService = createRepository(MsgLogSchema, {
  findOneSort: { updatedAt: -1 },
});
