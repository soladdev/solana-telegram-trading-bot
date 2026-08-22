import { TradeSchema } from "../models/index";
import { createRepository } from "../shared/database/base.repository";
import redisClient from "./redis";

const baseRepo = createRepository(TradeSchema);

export const TradeService = {
  ...baseRepo,

  getCustomTradeInfo: async (username: string, message_id: number) => {
    const key = `${username}${message_id}_trade`;
    return redisClient.get(key);
  },

  storeCustomTradeInfo: async (
    mint: string,
    username: string,
    message_id: number
  ) => {
    const key = `${username}${message_id}_trade`;
    await redisClient.set(key, mint);
    await redisClient.expire(key, 24 * 60 * 60);
  },

  getMintDecimal: async (mint: string) => {
    const key = `${mint}_decimal`;
    const data = await redisClient.get(key);
    if (data) return parseInt(data);
    return data;
  },

  setMintDecimal: async (mint: string, decimal: number) => {
    const key = `${mint}_decimal`;
    await redisClient.set(key, decimal);
  },
};
