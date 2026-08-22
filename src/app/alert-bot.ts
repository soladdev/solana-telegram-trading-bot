import TelegramBot from "node-telegram-bot-api";
import { AlertBotID } from "../bot.opts";
import {
  newReferralChannelHandler,
  removeReferralChannelHandler,
} from "../services/alert.bot.module";
import {
  ReferralChannelService,
  ReferralPlatform,
} from "../services/referral.channel.service";
import { ReferrerListService } from "../services/referrer.list.service";
import { wait } from "../utils/wait";
import { logger } from "../shared/logger";

export function registerAlertBotHandlers(alertBot: TelegramBot): void {
  alertBot.onText(/\/start/, async (msg) => {
    const { from, chat, text, message_id } = msg;
    logger.debug("alert-bot", "Start command received");

    if (!text?.includes(`/start@${AlertBotID}`)) return;

    await wait(3000);

    try {
      await alertBot.deleteMessage(chat.id, message_id);
    } catch {
      // Message may already be deleted
    }

    if (!from || !text.includes(" ")) return;

    const referrerInfo = await ReferrerListService.findLastOne({
      referrer: from.username,
      chatId: chat.id.toString(),
    });
    if (!referrerInfo) return;

    const parts = text.split(" ");
    if (parts[0] !== `/start@${AlertBotID}`) return;

    const botType = parts[1];
    const { referrer, chatId, channelName } = referrerInfo;
    const referralChannelService = new ReferralChannelService();

    if (botType === "tradebot") {
      await referralChannelService.addReferralChannel({
        creator: referrer,
        platform: ReferralPlatform.TradeBot,
        chat_id: chatId,
        channel_name: channelName,
      });
    } else if (botType === "bridgebot") {
      await referralChannelService.addReferralChannel({
        creator: referrer,
        platform: ReferralPlatform.BridgeBot,
        chat_id: chatId,
        channel_name: channelName,
      });
    }
  });

  alertBot.on("new_chat_members", async (msg) => {
    const data = await newReferralChannelHandler(msg);
    if (!data) return;

    try {
      await ReferrerListService.create(data);
      logger.info("alert-bot", "New referral member registered");
    } catch (err) {
      logger.error("alert-bot", "Failed to register referral member", err);
    }
  });

  alertBot.on("left_chat_member", async (msg) => {
    await removeReferralChannelHandler(msg);
  });
}
