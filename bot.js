import { setTimeout as sleep } from "node:timers/promises";

const { DUPE_API_KEY, ITEM_NAME, GAME = "cs2", DRY_RUN } = process.env;
const MAX_PRICE = Number(process.env.MAX_PRICE);
const BUDGET = Number(process.env.BUDGET);

if (!DUPE_API_KEY || !ITEM_NAME || !(MAX_PRICE > 0) || !(BUDGET > 0)) {
  throw new Error("Set DUPE_API_KEY, ITEM_NAME, MAX_PRICE and BUDGET in .env");
}

async function api(path, body) {
  const response = await fetch(`https://dupe.fi/api/v1${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${DUPE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(60_000),
  });
  return { status: response.status, ...(await response.json()) };
}

// Returns the cheapest listing of the exact item at or below maxPrice.
async function findListing(maxPrice, seen) {
  const query = new URLSearchParams({
    game: GAME,
    hash_name: ITEM_NAME,
    max_price: maxPrice,
    category: "BUY_NOW",
    sort_by: "price_asc",
  });
  const { status, data } = await api(`/market/get-listings?${query}`);
  if (status !== 200) throw new Error(`search returned ${status}`);
  return data.find((item) => item.hash_name === ITEM_NAME && !seen.has(item.id));
}

// Returns the price paid, or 0 if the listing could not be bought. Repeats the same
// request until the result is final. The order number stops it from paying twice.
async function buy(listing) {
  const order = { items: [{ id: listing.id }], order_number: `bot-${listing.id}` };

  while (true) {
    const { status, data, error } = await api("/buy/api-purchase", order).catch(() => ({}));

    if (status === 200) return Number(data.purchase?.trades[0]?.price ?? listing.price);
    if (status === 400 && data?.code !== "insufficient_usdc") return 0;
    if ([400, 401, 403, 409].includes(status)) {
      throw new Error(`Purchase stopped (${status}): ${data?.code ?? error}`);
    }
    await sleep(5_000);
  }
}

const seen = new Set();
let spent = 0;
console.log(`Watching ${ITEM_NAME} at or below $${MAX_PRICE}`);

while (BUDGET - spent >= 0.01) {
  const maxPrice = Math.min(MAX_PRICE, BUDGET - spent).toFixed(2);
  const listing = await findListing(maxPrice, seen).catch((error) =>
    console.log(`Search failed: ${error.message}`),
  );

  if (listing) {
    seen.add(listing.id);
    console.log(`Found ${listing.hash_name} for $${listing.price}`);

    if (DRY_RUN !== "false") {
      console.log("Dry run, not buying");
    } else {
      const paid = await buy(listing);
      spent += paid;
      console.log(
        paid ? `Bought for $${paid}. Spent $${spent.toFixed(2)} of $${BUDGET}` : "Not bought, moving on",
      );
    }
  }
  await sleep(5_000);
}
