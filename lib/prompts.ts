// ponytail: date-indexed instead of KV plus cron. The same prompt for everyone on a
// given day, with no storage and no scheduled worker. Swap to KV if it ever needs
// to be edited without a deploy.
const PROMPTS = [
  "being left on read",
  "the group chat that plans nothing",
  "'we need to talk' with no follow-up",
  "unskippable ads",
  "group projects",
  "1% battery and no charger",
  "voice notes over three minutes",
  "typing bubbles that just stop",
  "someone chewing near you",
  "'k.'",
  "apps that update and get worse",
  "landlords",
  "entry-level jobs that want five years of experience",
  "spoilers",
  "the friend who is 'five minutes away'",
  "wifi that says it is connected",
  "wet socks",
  "autocorrect",
  "people who play videos out loud on the bus",
  "subscriptions you cannot cancel",
  "ghosting",
  "passwords that need a special character",
  "roommates who do not do dishes",
  "delivery fees",
  "tangled chargers",
  "'per my last email'",
  "ticket queues that kick you out",
  "one earbud dying first",
  "being told to smile",
  "cookie banners",
  "8 a.m. anything",
];

export function promptOfTheDay(now = new Date()): string {
  const start = Date.UTC(now.getUTCFullYear(), 0, 0);
  const day = Math.floor((now.getTime() - start) / 86_400_000);
  return PROMPTS[day % PROMPTS.length];
}
