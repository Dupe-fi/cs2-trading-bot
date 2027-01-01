# CS2 Trading Bot in Node.js

A minimal trade bot for Counter-Strike 2 (CS2, formerly CS:GO) skins and S&box items. It watches live listings on [Dupe](https://dupe.fi) and buys the item you choose at or below your price. It is about 80 lines of Node.js with no npm packages and no Steam bot account.

It uses the [Dupe API](https://dupe.fi/api) with an API key. Purchases are paid in USDC from your own Dupe wallet, which you can fund by card, bank transfer or crypto. For a walkthrough, read [How to build a CS2 trading bot](https://dupe.fi/guides/cs2-trading-bot).

## How it works

1. Searches live listings every 5 seconds with [`GET /api/v1/market/get-listings`](https://dupe.fi/api#endpoint-v1-listings-get).
2. Buys the cheapest match at or below `MAX_PRICE` with [`POST /api/v1/buy/api-purchase`](https://dupe.fi/api#endpoint-v1-buy-api-purchase).
3. Repeats until it has spent `BUDGET`.

## Setup

You need [Node.js](https://nodejs.org) 20.6 or newer and a Dupe account.

1. Sign in to [Dupe](https://dupe.fi), open [Settings](https://dupe.fi/settings) and create an API key.
2. In Settings, turn on **Allow purchases with my API key**.
3. Add funds to your Dupe wallet by card, bank transfer or crypto.

```bash
git clone https://github.com/Dupe-fi/cs2-trading-bot.git
cd cs2-trading-bot
cp .env.example .env
```

Fill in `.env`:

| Variable | Description |
|---|---|
| `DUPE_API_KEY` | Your Dupe API key |
| `ITEM_NAME` | Exact market name, such as `AK-47 \| Redline (Field-Tested)` |
| `MAX_PRICE` | Highest listing price to buy, in USDC |
| `BUDGET` | Most to spend in one run, in USDC |
| `GAME` | `cs2` or `sbox` |
| `DRY_RUN` | `true` logs matches without buying. Set to `false` to buy |

## Run the bot

```bash
npm start
```

```
Watching AK-47 | Redline (Field-Tested) at or below $30
Found AK-47 | Redline (Field-Tested) for $25.45
Dry run, not buying
```

## Good to know

- Dupe charges the listing's current price when it receives the purchase. If the price rose after the bot's last search, you pay the new price, even above `MAX_PRICE`. Keep only what you want to trade with in the wallet.
- If the price changes while a purchase is being processed, Dupe cancels it before payment.
- Each purchase has its own order number, so a retry after a timeout never pays twice.
- The bot stops if your balance is too low or a purchase needs review.
- `BUDGET` counts the prices you actually paid and starts again each time you restart the bot.
- `Bought` means the payment went through. The item is delivered to your Steam account afterwards.

## Extend the bot with the Dupe API

| Goal | Endpoint |
|---|---|
| Set a fixed price and let sellers come to you | [Create buy offers](https://dupe.fi/api#endpoint-v1-buy-offers-create) |
| Sell items from your Steam inventory | [Create listings](https://dupe.fi/api#endpoint-v1-my-listings-create) |
| Sell instantly to the best buy offer | [Instant sell](https://dupe.fi/api#endpoint-v1-insta-sell-sell-item) |
| React to new listings in real time | [WebSocket feed](https://dupe.fi/api#endpoint-v1-listings-stream-get) |
| Track delivery | [Active trades](https://dupe.fi/api#endpoint-v1-trades-active) |

## More examples

- [Buy with your own Solana wallet](https://github.com/Dupe-fi/dupe-v1-api-purchase-example)
- [Sync the full CS2 and S&box listing catalogue](https://github.com/Dupe-fi/dupe-v1-api-sync-listing-catalogue-example)
- [Dupe API documentation](https://dupe.fi/api)

## License

[MIT](LICENSE)
