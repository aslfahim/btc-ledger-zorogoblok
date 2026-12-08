# Breakout Pyramid Basket

## Mechanism

- **Core basket:** the first time each asset is seen, buy 25% of total equity
  (`core = 25`). Every asset in the universe gets a core position from the start.
- **Pyramid into strength:** when an asset closes at a new 32-candle high
  (`L = 32`, close >= max of the last 32 closes), add 20% of total equity
  (`add = 20`). At most 2 adds per asset (`maxAdds = 2`).
- **Catastrophic stop:** if the close falls 600 bps (6%) below the core fill
  price (`cat = 600bps`, the open of the candle on which the core position
  first existed), sell 100% of that asset's position.

## Parameters

| Parameter | Value |
| --- | --- |
| core | 25 (% of equity) |
| add | 20 (% of equity) |
| L (breakout lookback) | 32 candles |
| cat (catastrophic stop) | 600 bps below core entry |
| maxAdds | 2 per asset |

## Ledger semantics

The bot mirrors the `btc-ledger/v1` engine exactly: pending orders fill at the
next candle's open for that asset, with a 0.3% fee; equity is cash plus all
positions marked at their latest close; all money arithmetic is `BigInt` with
floor division. Fully deterministic — no imports, no network, no randomness,
no `Date`.

## Practice results (local, `scorer_btc.py`)

- Full score: 1,052,003,385,992
- First half (h1): 979,644,681,120
- Second half (h2): 1,055,608,647,532
- Max drawdown: 2.755%
- Trades: 4
