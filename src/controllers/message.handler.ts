import TelegramBot from "node-telegram-bot-api";
import { isValidWalletAddress } from "../utils";
import { contractInfoScreenHandler } from "../screens/contract.info.screen";
import {
  AUTO_BUY_TEXT,
  BUY_XSOL_TEXT,
  PRESET_BUY_TEXT,
  SELL_XPRO_TEXT,
  SET_GAS_FEE,
  SET_JITO_FEE,
  SET_SLIPPAGE_TEXT,
  WITHDRAW_TOKEN_AMT_TEXT,
  WITHDRAW_XTOKEN_TEXT,
} from "../bot.opts";
import {
  buyHandler,
  sellHandler,
  setSlippageHandler,
} from "../screens/trade.screen";
import {
  withdrawAddressHandler,
  withdrawHandler,
} from "../screens/transfer.funds";
import {
  presetBuyBtnHandler,
  setCustomAutoBuyAmountHandler,
  setCustomBuyPresetHandler,
  setCustomFeeHandler,
  setCustomJitoFeeHandler,
} from "../screens/settings.screen";
import { stripHtml } from "../shared/utils/strip-html";
import { logger } from "../shared/logger";

const REPLY_HANDLERS: Array<{
  prompt: string;
  requiresNumber: boolean;
  handler: (
    bot: TelegramBot,
    msg: TelegramBot.Message,
    value: string | number,
    replyMessageId: number
  ) => Promise<void>;
}> = [
  {
    prompt: BUY_XSOL_TEXT,
    requiresNumber: true,
    handler: (bot, msg, value, replyId) =>
      buyHandler(bot, msg, value as number, replyId),
  },
  {
    prompt: SELL_XPRO_TEXT,
    requiresNumber: true,
    handler: (bot, msg, value, replyId) =>
      sellHandler(bot, msg, value as number, replyId),
  },
  {
    prompt: WITHDRAW_XTOKEN_TEXT,
    requiresNumber: true,
    handler: (bot, msg, value, replyId) =>
      withdrawHandler(bot, msg, String(value), replyId),
  },
  {
    prompt: SET_SLIPPAGE_TEXT,
    requiresNumber: true,
    handler: (bot, msg, value, replyId) =>
      setSlippageHandler(bot, msg, value as number, replyId),
  },
  {
    prompt: PRESET_BUY_TEXT,
    requiresNumber: true,
    handler: (bot, msg, value, replyId) =>
      setCustomBuyPresetHandler(bot, msg, value as number, replyId),
  },
  {
    prompt: AUTO_BUY_TEXT,
    requiresNumber: true,
    handler: (bot, msg, value, replyId) =>
      setCustomAutoBuyAmountHandler(bot, msg, value as number, replyId),
  },
  {
    prompt: SET_GAS_FEE,
    requiresNumber: true,
    handler: (bot, msg, value, replyId) =>
      setCustomFeeHandler(bot, msg, value as number, replyId),
  },
  {
    prompt: SET_JITO_FEE,
    requiresNumber: true,
    handler: (bot, msg, value, replyId) => {
      const amount = (value as number) > 0.0001 ? (value as number) : 0.0001;
      return setCustomJitoFeeHandler(bot, msg, amount, replyId);
    },
  },
  {
    prompt: WITHDRAW_TOKEN_AMT_TEXT,
    requiresNumber: false,
    handler: (bot, msg, value, replyId) =>
      withdrawAddressHandler(bot, msg, String(value), replyId),
  },
];

const NUMBER_REGEX = /^[0-9]+(\.[0-9]+)?$/;

export const messageHandler = async (
  bot: TelegramBot,
  msg: TelegramBot.Message
) => {
  try {
    const messageText = msg.text;
    if (!messageText) return;

    const { reply_to_message } = msg;

    if (reply_to_message?.text) {
      const replyText = stripHtml(reply_to_message.text);
      const isNumber = NUMBER_REGEX.test(messageText);

      for (const entry of REPLY_HANDLERS) {
        if (stripHtml(entry.prompt) !== replyText) continue;
        if (entry.requiresNumber && !isNumber) return;

        const value = entry.requiresNumber
          ? Number(messageText)
          : messageText;
        await entry.handler(
          bot,
          msg,
          value,
          reply_to_message.message_id
        );
        return;
      }
      return;
    }

    if (isValidWalletAddress(messageText)) {
      await contractInfoScreenHandler(bot, msg, messageText);
    }
  } catch (err) {
    logger.error("message", "Message handler error", err);
  }
};
