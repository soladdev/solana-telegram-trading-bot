import { PositionSchema } from "../models/index";
import { createRepository } from "../shared/database/base.repository";

const baseRepo = createRepository(PositionSchema);

export const PositionService = {
  ...baseRepo,

  updateBuyPosition: async function (params: {
    wallet_address: string;
    mint: string;
    chat_id: number;
    username: string;
    volume: number;
    amount: number;
  }) {
    const { wallet_address, mint, chat_id, username, volume, amount } = params;

    let position = await PositionSchema.findOne({ wallet_address, mint });

    if (!position) {
      position = new PositionSchema({
        wallet_address,
        mint,
        chat_id,
        username,
        volume,
        sol_amount: amount,
      });
    } else {
      position.volume += volume;
      position.sol_amount += amount;
    }
    await position.save();
  },

  updateSellPosition: async function (params: {
    wallet_address: string;
    mint: string;
    chat_id: number;
    username: string;
    percent: number;
  }) {
    const { wallet_address, mint, chat_id, username, percent } = params;

    const position = await this.findOne({
      wallet_address,
      mint,
      chat_id,
      username,
    });

    if (!position) return null;

    if (percent >= 100) {
      position.sol_amount = 0;
      position.volume = 0;
    } else {
      position.sol_amount = (position.sol_amount * (100 - percent)) / 100;
      position.volume = (position.volume * (100 - percent)) / 100;
    }

    await position.save();
    return position;
  },
};
