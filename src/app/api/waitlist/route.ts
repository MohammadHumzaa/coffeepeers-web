import { getWaitlistAdapter } from "@/lib/waitlist/adapters";
import { createWaitlistHandler } from "@/lib/waitlist/handler";
import { createRateLimiter } from "@/lib/waitlist/rate-limit";

const limiter = createRateLimiter({
  limit: Number(process.env.WAITLIST_RATE_LIMIT) || 5,
  windowMs: 10 * 60 * 1000,
});

const handle = createWaitlistHandler({
  limiter,
  getAdapter: () => getWaitlistAdapter(process.env),
});

export async function POST(request: Request) {
  return handle(request);
}
