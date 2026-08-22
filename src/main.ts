import TelegramBot from "node-telegram-bot-api";
import { TELEGRAM_BOT_API_TOKEN } from "./config";
import { BotMenu } from "./bot.opts";
import { WelcomeScreenHandler } from "./screens/welcome.screen";
import { callbackQueryHandler } from "./controllers/callback.handler";
import { messageHandler } from "./controllers/message.handler";
import { positionScreenHandler } from "./screens/position.screen";
import { UserService } from "./services/user.service";
import { alertBot, runAlertBotSchedule } from "./cron/alert.bot.cron";
import { runSOLPriceUpdateSchedule } from "./cron/sol.price.cron";
import { settingScreenHandler } from "./screens/settings.screen";
import { runListener } from "./raydium";
import { runOpenmarketCronSchedule } from "./cron/remove.openmarket.cron";
import { registerAlertBotHandlers } from "./app/alert-bot";
import { logger } from "./shared/logger";

const token = TELEGRAM_BOT_API_TOKEN;

if (!token) {
  throw new Error(
    "TELEGRAM_BOT_API_TOKEN is not defined in the environment variables"
  );
}

export interface ReferralIdenticalType {
  referrer: string;
  chatId: string;
  messageId: string;
  channelName: string;
}

const startTradeBot = () => {
  const bot = new TelegramBot(token, { polling: true });

  runOpenmarketCronSchedule();
  runListener();
  runAlertBotSchedule();
  runSOLPriceUpdateSchedule();
  bot.setMyCommands(BotMenu);

  bot.on("callback_query", (callbackQuery) => {
    callbackQueryHandler(bot, callbackQuery);
  });

  bot.on("message", (msg) => {
    messageHandler(bot, msg);
  });

  bot.onText(/\/start/, async (msg) => {
    bot.deleteMessage(msg.chat.id, msg.message_id);
    await WelcomeScreenHandler(bot, msg);

    const referralcode = UserService.extractUniqueCode(msg.text ?? "");
    if (referralcode && referralcode !== "") {
      const chat = msg.chat;
      if (chat.username) {
        const data = await UserService.findLastOne({ username: chat.username });
        if (data?.referral_code) return;
        await UserService.updateMany(
          { username: chat.username },
          { referral_code: referralcode, referral_date: new Date() }
        );
      }
    }
  });

  bot.onText(/\/position/, async (msg) => {
    await positionScreenHandler(bot, msg);
  });

  bot.onText(/\/settings/, async (msg) => {
    await settingScreenHandler(bot, msg);
  });

  registerAlertBotHandlers(alertBot);
  logger.info("trade-bot", "Bot started and polling");
};

export default startTradeBot;
