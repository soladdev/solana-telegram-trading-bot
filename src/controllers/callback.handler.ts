import TelegramBot from "node-telegram-bot-api";
import {
  contractInfoScreenHandler,
  refreshHandler,
} from "../screens/contract.info.screen";
import { GasFeeEnum } from "../services/user.trade.setting.service";
import {
  buyCustomAmountScreenHandler,
  buyHandler,
  sellCustomAmountScreenHandler,
  sellHandler,
  setSlippageScreenHandler,
} from "../screens/trade.screen";
import {
  cancelWithdrawHandler,
  transferFundScreenHandler,
  withdrawButtonHandler,
  withdrawCustomAmountScreenHandler,
  withdrawHandler,
} from "../screens/transfer.funds";
import {
  welcomeGuideHandler,
} from "../screens/welcome.screen";
import {
  autoBuyAmountScreenHandler,
  changeGasFeeHandler,
  changeJitoTipFeeHandler,
  generateNewWalletHandler,
  pnlCardHandler,
  presetBuyAmountScreenHandler,
  presetBuyBtnHandler,
  revealWalletPrivatekyHandler,
  setCustomFeeScreenHandler,
  setCustomJitoFeeScreenHandler,
  settingScreenHandler,
  switchAutoBuyOptsHandler,
  switchBurnOptsHandler,
  switchWalletHandler,
  walletViewHandler,
} from "../screens/settings.screen";
import { positionScreenHandler } from "../screens/position.screen";
import { OpenReferralWindowHandler } from "../screens/referral.link.handler";
import {
  openAlertBotDashboard,
  sendMsgForAlertScheduleHandler,
  updateSchedule,
} from "../screens/bot.dashboard";
import {
  backToReferralHomeScreenHandler,
  refreshPayoutHandler,
  sendPayoutAddressManageScreen,
  setSOLPayoutAddressHandler,
} from "../screens/payout.screen";
import { logger } from "../shared/logger";

type CallbackMessage = TelegramBot.Message;
type CommandHandler = (
  bot: TelegramBot,
  message: CallbackMessage,
  command: string
) => Promise<void>;

const exactHandlers: Record<string, CommandHandler> = {
  pos_ref: async (bot, message) => {
    await positionScreenHandler(bot, message, message.message_id);
  },
  switch_gas: async (bot, message) => {
    await changeGasFeeHandler(bot, message, GasFeeEnum.LOW);
  },
  custom_gas: async (bot, message) => {
    await setCustomFeeScreenHandler(bot, message);
  },
  switch_mev: async (bot, message) => {
    await changeJitoTipFeeHandler(bot, message);
  },
  custom_jitofee: async (bot, message) => {
    await setCustomJitoFeeScreenHandler(bot, message);
  },
  referral: async (bot, message) => {
    await OpenReferralWindowHandler(bot, message);
  },
  payout_address: async (bot, message) => {
    await sendPayoutAddressManageScreen(
      bot,
      message.chat,
      message.message_id
    );
  },
  set_sol_address: async (bot, message) => {
    await setSOLPayoutAddressHandler(bot, message.chat);
  },
  refresh_payout: async (bot, message) => {
    await refreshPayoutHandler(bot, message);
  },
  alert_bot: async (bot, message) => {
    bot.deleteMessage(message.chat.id, message.message_id);
    await openAlertBotDashboard(bot, message.chat);
  },
  refresh_alert_bot: async (bot, message) => {
    bot.deleteMessage(message.chat.id, message.message_id);
    await openAlertBotDashboard(bot, message.chat);
  },
  back_from_ref: async (bot, message) => {
    await backToReferralHomeScreenHandler(bot, message.chat, message);
  },
  refresh: async (bot, message) => {
    await refreshHandler(bot, message);
  },
  pnl_card: async (bot, message) => {
    await pnlCardHandler(bot, message);
  },
};

const prefixHandlers: Array<{ prefix: string; handler: CommandHandler }> = [
  {
    prefix: "SPS_",
    handler: async (bot, message, command) => {
      await contractInfoScreenHandler(
        bot,
        message,
        command.slice(4),
        "switch_buy",
        true
      );
    },
  },
  {
    prefix: "BS_",
    handler: async (bot, message, command) => {
      await contractInfoScreenHandler(
        bot,
        message,
        command.slice(3),
        "switch_buy"
      );
    },
  },
  {
    prefix: "SS_",
    handler: async (bot, message, command) => {
      await contractInfoScreenHandler(
        bot,
        message,
        command.slice(3),
        "switch_sell"
      );
    },
  },
  {
    prefix: "TF_",
    handler: async (bot, message, command) => {
      await withdrawButtonHandler(bot, message, command.slice(3));
    },
  },
  {
    prefix: "withdraw_",
    handler: async (bot, message, command) => {
      await withdrawHandler(bot, message, command.slice("withdraw_".length));
    },
  },
  {
    prefix: "revealpk_",
    handler: async (bot, message, command) => {
      await revealWalletPrivatekyHandler(
        bot,
        message,
        Number(command.slice("revealpk_".length))
      );
    },
  },
  {
    prefix: "usewallet_",
    handler: async (bot, message, command) => {
      await switchWalletHandler(
        bot,
        message,
        Number(command.slice("usewallet_".length))
      );
    },
  },
  {
    prefix: "buytoken_",
    handler: async (bot, message, command) => {
      await buyHandler(bot, message, Number(command.slice("buytoken_".length)));
    },
  },
  {
    prefix: "selltoken_",
    handler: async (bot, message, command) => {
      await sellHandler(
        bot,
        message,
        Number(command.slice("selltoken_".length))
      );
    },
  },
  {
    prefix: "preset_buy_",
    handler: async (bot, message, command) => {
      await presetBuyAmountScreenHandler(
        bot,
        message,
        parseInt(command.slice("preset_buy_".length))
      );
    },
  },
  {
    prefix: "schedule_time_",
    handler: async (bot, message, command) => {
      await updateSchedule(bot, message.chat, command.slice(14));
    },
  },
];

const includesHandlers: Array<{ match: string; handler: CommandHandler }> = [
  {
    match: "dismiss_message",
    handler: async (bot, message) => {
      bot.deleteMessage(message.chat.id, message.message_id);
    },
  },
  {
    match: "cancel_withdraw",
    handler: async (bot, message) => {
      await cancelWithdrawHandler(bot, message);
    },
  },
  {
    match: "dummy_button",
    handler: async () => {},
  },
  {
    match: "position",
    handler: async (bot, message) => {
      await positionScreenHandler(bot, message);
    },
  },
  {
    match: "burn_switch",
    handler: async (bot, message) => {
      await switchBurnOptsHandler(bot, message);
    },
  },
  {
    match: "autobuy_switch",
    handler: async (bot, message) => {
      await switchAutoBuyOptsHandler(bot, message);
    },
  },
  {
    match: "autobuy_amount",
    handler: async (bot, message) => {
      await autoBuyAmountScreenHandler(bot, message, message.message_id);
    },
  },
  {
    match: "transfer_funds",
    handler: async (bot, message) => {
      await transferFundScreenHandler(bot, message, message.message_id);
    },
  },
  {
    match: "withdrawtoken_custom",
    handler: async (bot, message) => {
      await withdrawCustomAmountScreenHandler(bot, message);
    },
  },
  {
    match: "settings",
    handler: async (bot, message) => {
      await settingScreenHandler(bot, message, message.message_id);
    },
  },
  {
    match: "generate_wallet",
    handler: async (bot, message) => {
      await generateNewWalletHandler(bot, message);
    },
  },
  {
    match: "back_home",
    handler: async (bot, message) => {
      await welcomeGuideHandler(bot, message, message.message_id);
    },
  },
  {
    match: "buy_custom",
    handler: async (bot, message) => {
      await buyCustomAmountScreenHandler(bot, message);
    },
  },
  {
    match: "sell_custom",
    handler: async (bot, message) => {
      await sellCustomAmountScreenHandler(bot, message);
    },
  },
  {
    match: "set_slippage",
    handler: async (bot, message) => {
      await setSlippageScreenHandler(bot, message);
    },
  },
  {
    match: "preset_setting",
    handler: async (bot, message) => {
      await presetBuyBtnHandler(bot, message);
    },
  },
  {
    match: "wallet_view",
    handler: async (bot, message) => {
      await walletViewHandler(bot, message);
    },
  },
  {
    match: "alert_schedule",
    handler: async (bot, message) => {
      await sendMsgForAlertScheduleHandler(bot, message.chat);
    },
  },
];

async function dispatchCommand(
  bot: TelegramBot,
  message: CallbackMessage,
  command: string
): Promise<boolean> {
  const exactHandler = exactHandlers[command];
  if (exactHandler) {
    await exactHandler(bot, message, command);
    return true;
  }

  for (const { prefix, handler } of prefixHandlers) {
    if (command.startsWith(prefix)) {
      await handler(bot, message, command);
      return true;
    }
  }

  for (const { match, handler } of includesHandlers) {
    if (command.includes(match)) {
      await handler(bot, message, command);
      return true;
    }
  }

  return false;
}

export const callbackQueryHandler = async (
  bot: TelegramBot,
  callbackQuery: TelegramBot.CallbackQuery
) => {
  try {
    const { data: callbackData, message: callbackMessage } = callbackQuery;
    if (!callbackData || !callbackMessage) return;

    const { command } = JSON.parse(callbackData) as { command: string };
    const handled = await dispatchCommand(bot, callbackMessage, command);

    if (!handled) {
      logger.warn("callback", `Unhandled command: ${command}`);
    }
  } catch (err) {
    logger.error("callback", "Callback handler error", err);
  }
};
