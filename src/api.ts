import type { ChartTrade } from "./website/price-history";
import type { TradingSuspension } from "./website/suspensions";
import type { ChanceKind } from "./website/chance-cards";
import type { Pack } from "./website/packs";
import type { RightsIssue } from "./website/rights-issue";
import { makeFunctionReference } from "convex/server";

export { companyRoleThresholds } from "./website/company-roles";

export type CompanyRole = "chairman" | "director";

export type PublicReveal = {
    period: number;
    trades?: ChartTrade[];
    prices: { stockKey: number; value: number }[];
    suspended: number[]; suspensionPeriod?: number; revealProgress?: { step: number; summary: boolean };
    targetedSuspensions?: { stockKey: number; playerIds: string[] }[];
    stocks: { key: number; name: string; display: boolean; imagePath: string; secondaryImagePath: string; variation?: number }[];
    insights: { _id: string; playerId: string; stockKey: number; value: number; description: string; resolved: boolean;
        chanceKind?: "rights" | "hold" | "loan" | "print-money" | "debenture" | "bankruptcy-buyout" | "option"; used?: boolean; period?: number; bonusRole?: CompanyRole; removedInsightId?: string;
        forecast?: { from: number; to: number }; marketSteps?: number[] }[];
};
export type Board = {
    reveal?: PublicReveal | null;
    trades?: ChartTrade[];
    portfolioHistory?: { round: number; netWorth: { playerId: string; value: number; before?: number; cashChange?: number; stockValues?: number[];
        stockQuotes?: { stockKey: number; before: number; after: number; quantity?: number; frozen?: boolean }[] }[] }[];
    portfolioEvents?: { id: string; period: number; playerId: string; turn: number; before: number; after: number;
        chanceKind?: ChanceKind; stockKey?: number; quantity?: number; message: string; cashBonus?: number }[];
    historyIncludesTrades?: true;
    latestPurchase: { title: string; message: string } | null;
    game: { id?: string; tradeHistoryStart?: number; code: string; status: "waiting" | "playing" | "closed" | "special_insights" | "finished";
        pack?: Pack; tradingDates?: { from: string; to: string; boundaries?: string[]; dailyCloses?: string[][] };
        tradingSuspensions?: TradingSuspension[];
        rightsIssue?: RightsIssue; tvControlled?: boolean; currentPeriod: number; periodCount: number; turn: number; currentPlayerId?: string };
    stocks: { key: number; name: string; imagePath?: string; secondaryImagePath?: string; startingValue: number; value: number; held: number }[];
    players: { id: string; name: string; profileRoot?: string; kind?: "human" | "npc"; cash: number; netWorth: number;
        holdings: { stockKey: number; quantity: number }[]; roles?: { stockKey: number; role: CompanyRole }[] }[];
    history: { period: number; prices: { stockKey: number; value: number }[];
        steps?: { stockKey: number; values: number[]; count: number }[] }[];
    feed: { id: string; at: number; period: number; title: string; message: string;
        imageRoot?: string; colour?: string; stockKey?: number; quantity?: number; cashBonus?: number; debenturePayout?: number; redemptionName?: string; roleBefore?: CompanyRole; roleAfter?: CompanyRole }[];
};

export const tv = {
    board: makeFunctionReference<"query", { code: string; separateSubscriptions?: boolean }, Board | null>("tv:board"),
    trades: makeFunctionReference<"query", { gameId: string; seatCount: number; start?: number;
        range?: { from: number; before: number } }, ChartTrade[]>("tv:trades"),
    create: makeFunctionReference<"mutation", { code?: string; periodCount: number; token: string; pack?: Pack }, string>("tv:create"),
    setLength: makeFunctionReference<"mutation", { code: string; token: string; periodCount: number }, null>("tv:setLength"),
    setPack: makeFunctionReference<"mutation", { code: string; token: string; pack: Pack }, null>("tv:setPack"),
    next: makeFunctionReference<"mutation", { code: string; token: string; expectedPeriod: number }, null>("tv:next"),
    start: makeFunctionReference<"mutation", { code: string; token: string }, null>("tv:start"),
};

export const rounds = {
    progress: makeFunctionReference<"query", { gameId: string },
        { period: number; step: number; summary: boolean } | null>("rounds:progress"),
    moveReveal: makeFunctionReference<"mutation", { code: string; expectedPeriod: number; step: number; summary: boolean }, null>("rounds:moveReveal"),
    beginSuspensions: makeFunctionReference<"mutation", { code: string; expectedPeriod: number }, null>("rounds:beginSuspensions"),
    skipSuspension: makeFunctionReference<"mutation", { code: string; expectedPeriod: number; insightId: string }, null>("rounds:skipSuspension"),
};

export const rightsIssue = {
    skip: makeFunctionReference<"mutation", { code: string; insightId: string; expectedIndex: number }, null>("rightsIssue:skip"),
};
