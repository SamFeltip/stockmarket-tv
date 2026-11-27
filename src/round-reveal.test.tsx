import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { Board } from "./api";
import { RoundPresentation } from "./RoundPresentation";
import { boardFixture } from "./test-fixtures/board";
import { cashStockKey } from "./website/chance-cards";

const snapshot: Board = {
    ...boardFixture,
    game: { ...boardFixture.game, status: "closed" },
    feed: [],
    reveal: {
        period: boardFixture.game.currentPeriod,
        suspended: [],
        prices: boardFixture.stocks.map((stock) => ({ stockKey: stock.key, value: stock.value })),
        stocks: boardFixture.stocks.map((stock) => ({
            ...stock, display: true, imagePath: "/stock.png", secondaryImagePath: "/stock.png",
        })),
        insights: [
            { _id: "gain", playerId: "1", stockKey: 7, value: 0.5, description: "Stock gain", resolved: false },
            { _id: "loss", playerId: "1", stockKey: 8, value: -0.25, description: "Stock loss", resolved: false },
            { _id: "cash", playerId: "1", stockKey: cashStockKey, value: -0.1, description: "Cash loss", resolved: false },
        ],
    },
};

function renderReveal(step: number, summary = true)
{
    return renderToStaticMarkup(<RoundPresentation
        snapshot={{ ...snapshot, reveal: { ...snapshot.reveal!, revealProgress: { step, summary } } }}
        onNext={() => undefined} onBack={() => undefined} busy={false} error=""
    />);
}

it("shows each player's signed change for the completed stock or cash reveal", () =>
{
    expect(renderReveal(0, false)).not.toContain("round-player-change");

    const initialStock = renderReveal(0);
    expect(initialStock.match(/round-player-change/g)).toHaveLength(snapshot.players.length);
    expect(initialStock).toContain('wealth-gain">Change +£500');
    expect(initialStock).toContain('fw-bold">Change £0');

    const nextStock = renderReveal(1);
    expect(nextStock).toContain('wealth-loss">Change −£250');
    expect(nextStock).not.toContain("Change +£500");

    const cash = renderReveal(snapshot.stocks.length);
    expect(cash.match(/round-player-change/g)).toHaveLength(snapshot.players.length);
    expect(cash).toContain('wealth-loss">Change −£4,500');
    expect(cash).not.toContain("Change −£250");
});
