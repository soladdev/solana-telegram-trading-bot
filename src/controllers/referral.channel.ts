import { ReferralChannelSchema } from "../models";
import { createRepository } from "../shared/database/base.repository";

const baseRepo = createRepository(ReferralChannelSchema);

export const ReferralChannelController = {
  ...baseRepo,

  create: async (
    creator: string,
    channel_name: string,
    chat_id: string,
    referral_code: string
  ) => {
    try {
      const data = { channel_name, creator, chat_id, referral_code };
      const options = {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      };
      await ReferralChannelSchema.findOneAndUpdate({ chat_id }, data, options);
    } catch (err) {
      console.log(err);
    }
  },
};
