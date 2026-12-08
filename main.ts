// Breakout Pyramid Basket — BTC Ledger bot (btc-ledger/v1), deterministic, BigInt only.
type Pending =
  | { asset: string; kind: "buy"; spend: bigint }
  | { asset: string; kind: "sell"; qty: bigint };

type Strat = { bought: boolean; entry: bigint | null; adds: number };

const SCALE: bigint = 1000000000000n;
let btc: bigint = 1000000000000n;
const pos: Map<string, bigint> = new Map();
const latest: Map<string, bigint> = new Map();
const closes: Map<string, bigint[]> = new Map();
const strat: Map<string, Strat> = new Map();
let pending: Pending[] = [];

function getPos(a: string): bigint {
  return pos.get(a) ?? 0n;
}
function getStrat(a: string): Strat {
  let s = strat.get(a);
  if (!s) {
    s = { bought: false, entry: null, adds: 0 };
    strat.set(a, s);
  }
  return s;
}
function equity(): bigint {
  let e: bigint = btc;
  for (const [x, p] of pos) {
    const l = latest.get(x);
    if (l !== undefined && p !== 0n) {
      e += (p * l) / SCALE;
    }
  }
  return e;
}

function decide(a: string, open: bigint, price: bigint): { action: string; pct?: number } {
  const s = getStrat(a);
  const p: bigint = getPos(a);
  if (p > 0n && s.entry === null) {
    s.entry = open;
  }
  if (!s.bought) {
    s.bought = true;
    return { action: "buy", pct: 25 };
  }
  if (s.entry !== null && p > 0n && price * 10000n <= s.entry * (10000n - 600n)) {
    return { action: "sell", pct: 100 };
  }
  const hist = closes.get(a) ?? [];
  if (hist.length >= 32 && s.adds < 2) {
    let hi: bigint = hist[hist.length - 32];
    for (let i = hist.length - 31; i < hist.length; i++) {
      if (hist[i] > hi) hi = hist[i];
    }
    if (price >= hi) {
      s.adds += 1;
      return { action: "buy", pct: 20 };
    }
  }
  return { action: "hold" };
}

function processLine(line: string): string {
  const obj = JSON.parse(line);
  const a: string = obj.asset;
  const open: bigint = BigInt(obj.open);
  const close: bigint = BigInt(obj.close);
  // 1. Fill pending orders for this asset at open, in queue order.
  const remaining: Pending[] = [];
  for (const ord of pending) {
    if (ord.asset !== a) {
      remaining.push(ord);
      continue;
    }
    if (ord.kind === "buy") {
      const qty: bigint = ((ord.spend * 9970n) / 10000n) * SCALE / open;
      if (qty > 0n) {
        btc -= ord.spend;
        pos.set(a, getPos(a) + qty);
      }
    } else {
      const proceeds: bigint = ((ord.qty * open) / SCALE) * 9970n / 10000n;
      btc += proceeds;
      pos.set(a, getPos(a) - ord.qty);
    }
  }
  pending = remaining;
  // 2. Update latest and history.
  latest.set(a, close);
  let hist = closes.get(a);
  if (!hist) {
    hist = [];
    closes.set(a, hist);
  }
  hist.push(close);
  // 3. Strategy decision.
  const cand = decide(a, open, close);
  // 4. Ledger gating for buy/sell.
  if (cand.action === "buy" && cand.pct !== undefined) {
    const pct: bigint = BigInt(cand.pct);
    const E: bigint = equity();
    const spend: bigint = (E * pct) / 100n;
    let reserved: bigint = 0n;
    for (const ord of pending) {
      if (ord.kind === "buy") reserved += ord.spend;
    }
    if (spend <= 0n || spend > btc - reserved) {
      return JSON.stringify({ action: "hold" });
    }
    pending.push({ asset: a, kind: "buy", spend });
    return JSON.stringify({ action: "buy", pct: cand.pct });
  }
  if (cand.action === "sell" && cand.pct !== undefined) {
    const p: bigint = getPos(a);
    if (p === 0n) {
      return JSON.stringify({ action: "hold" });
    }
    const pct: bigint = BigInt(cand.pct);
    const E: bigint = equity();
    const l: bigint = latest.get(a) as bigint;
    let amt: bigint = ((E * pct) / 100n) * SCALE / l;
    if (amt >= p) amt = p;
    if (amt === 0n) {
      return JSON.stringify({ action: "hold" });
    }
    pending.push({ asset: a, kind: "sell", qty: amt });
    return JSON.stringify({ action: "sell", pct: cand.pct });
  }
  return JSON.stringify({ action: "hold" });
}

async function writeLine(s: string): Promise<void> {
  const ok: boolean = process.stdout.write(s + "\n");
  if (!ok) {
    await new Promise<void>((resolve) => {
      process.stdout.once("drain", () => resolve());
    });
  }
}

async function main(): Promise<void> {
  let buf: string = "";
  for await (const chunk of process.stdin) {
    buf += (chunk as Buffer).toString("utf-8");
    let idx: number = buf.indexOf("\n");
    while (idx >= 0) {
      const line: string = buf.slice(0, idx);
      buf = buf.slice(idx + 1);
      if (line.trim().length > 0) {
        await writeLine(processLine(line));
      }
      idx = buf.indexOf("\n");
    }
  }
  if (buf.trim().length > 0) {
    await writeLine(processLine(buf));
  }
}

main();
