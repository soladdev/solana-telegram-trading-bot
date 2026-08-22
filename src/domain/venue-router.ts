import { PublicKey } from "@solana/web3.js";
import { RAYDIUM_PASS_TIME, private_connection } from "../config";
import { getCoinData } from "../pump/api";
import { getPriceInSOL } from "../raydium/raydium.service";
import { JupiterService } from "../services/jupiter.service";
import { RaydiumTokenService } from "../services/raydium.token.service";
import { TokenService } from "../services/token.metadata";

export interface VenueResolution {
  isJupiterTradable: boolean;
  isPumpfunTradable: boolean;
  raydiumPoolInfo: Awaited<
    ReturnType<typeof RaydiumTokenService.findLastOne>
  >;
}

export interface TokenMetadata {
  name: string;
  symbol: string;
  decimals: number;
  isToken2022: boolean;
  isRaydium: boolean;
  price?: number;
}

export async function resolveVenue(mint: string): Promise<VenueResolution> {
  const raydiumPoolInfo = await RaydiumTokenService.findLastOne({ mint });
  const jupiterService = new JupiterService();
  let isJupiterTradable = false;
  let isPumpfunTradable = false;

  if (!raydiumPoolInfo) {
    const jupiterTradeable = await jupiterService.checkTradableOnJupiter(mint);
    if (!jupiterTradeable) {
      isPumpfunTradable = true;
    } else {
      isJupiterTradable = jupiterTradeable;
    }
  } else {
    const duration = Date.now() - raydiumPoolInfo.creation_ts;
    if (duration >= RAYDIUM_PASS_TIME) {
      isJupiterTradable = await jupiterService.checkTradableOnJupiter(mint);
    }
  }

  return { isJupiterTradable, isPumpfunTradable, raydiumPoolInfo };
}

export async function resolveTokenMetadata(
  mint: string,
  venue: VenueResolution,
  options: { includePrice?: boolean } = {}
): Promise<TokenMetadata | null> {
  const { isPumpfunTradable, isJupiterTradable, raydiumPoolInfo } = venue;

  if (isPumpfunTradable) {
    const coinData = await getCoinData(mint);
    if (!coinData) return null;

    const metadata = await TokenService.getMintMetadata(
      private_connection,
      new PublicKey(mint)
    );
    if (!metadata) return null;

    return {
      name: coinData.name,
      symbol: coinData.symbol,
      decimals: metadata.parsed.info.decimals,
      isToken2022: metadata.program === "spl-token-2022",
      isRaydium: false,
    };
  }

  if (raydiumPoolInfo && !isJupiterTradable) {
    const metadata = await TokenService.getMintMetadata(
      private_connection,
      new PublicKey(mint)
    );
    if (!metadata) return null;

    const result: TokenMetadata = {
      name: raydiumPoolInfo.name,
      symbol: raydiumPoolInfo.symbol,
      decimals: metadata.parsed.info.decimals,
      isToken2022: metadata.program === "spl-token-2022",
      isRaydium: true,
    };

    if (options.includePrice) {
      const priceInSOL = await getPriceInSOL(mint);
      const solprice = await TokenService.getSOLPrice();
      result.price = priceInSOL * solprice;
    }

    return result;
  }

  const mintinfo = await TokenService.getMintInfo(mint);
  if (!mintinfo) return null;

  return {
    name: mintinfo.overview.name || "",
    symbol: mintinfo.overview.symbol || "",
    decimals: mintinfo.overview.decimals || 9,
    isToken2022: mintinfo.secureinfo.isToken2022,
    isRaydium: false,
    price: options.includePrice ? mintinfo.overview.price || 0 : undefined,
  };
}
