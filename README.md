# Breakout Pyramid Basket

[![make.fun · u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![rank](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/aslfahim/btc-ledger-zorogoblok/rank.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![reward](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/aslfahim/btc-ledger-zorogoblok/reward.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)

A BTC Ledger trading bot for the make.fun bounty "BTC Ledger — trade 14 assets,
keep the most". It opens a 25%-of-equity core position in every asset, pyramids
+20% into assets closing at new 32-candle highs (max 2 adds per asset), and
exits an asset entirely on a catastrophic stop 600 bps below its core entry.
See [STRATEGY.md](STRATEGY.md) for the full mechanism and parameters.

## Run

```sh
node main.ts
```

The bot reads JSON candle lines on stdin (`btc-ledger/v1`) and writes exactly
one JSON action line per candle on stdout. It is fully deterministic, uses
`BigInt` for all money arithmetic, and needs no dependencies.

## License

MIT
