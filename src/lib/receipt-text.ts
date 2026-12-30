import { shopUpi } from "@/data/shop-ordering";

/** What a payment screenshot says, as read on the customer's device. */
export type ReceiptReading = {
  verdict: "ok" | "not-receipt" | "not-paid" | "wrong-amount" | /** A payment to Sneha, but no amount could be read. Sneha is told to look herself. */ "amount-unclear" | "wrong-payee" | "too-old";
  app: string; reference: string; amountSeen: boolean; payeeSeen: boolean;
  /** As shown on the screenshot, e.g. "29 Dec 2026, 10:15 pm"; empty when there is none. */
  paidAt: string;
  /** The time shown is before the order was placed, or in the future. Sneha is told; it isn't refused. */
  oddTime: boolean;
};

const apps: [RegExp, string][] = [
  [/google\s?pay|\bg\s?pay\b|google transaction/i, "Google Pay"], [/phone\s?pe\b/i, "PhonePe"], [/pay\s?tm\b/i, "Paytm"], [/\bcred\b/i, "CRED"], [/\bbhim\b/i, "BHIM"],
  [/amazon\s?pay/i, "Amazon Pay"], [/super\.?money/i, "super.money"], [/\bnavi\b/i, "Navi"], [/whats\s?app/i, "WhatsApp Pay"], [/mobi\s?kwik/i, "MobiKwik"], [/\bjupiter\b/i, "Jupiter"], [/\bslice\b/i, "slice"],
];
// Someone paid: the one thing every app says once the money has gone.
const done = /\b(paid to|paid successfully|completed|success(?:ful|fully)?|payment to|payment of|sent to|money sent|you paid|debited|transferred|transfer to|trf to)\b/i;
const notDone = /\b(fail(?:ed|ure)|declined|unsuccessful|pending|processing|in progress|cancelled|canceled|expired|reversed|refunded|on hold)\b/i;
// Screens from before paying, and pages of this website, also show the amount and Sneha's name.
const beforePaying = /enter (?:your )?upi pin|proceed to pay|\bpay now\b|swipe to pay|slide to pay|choose (?:an )?account|scan (?:with any|to pay|the qr)|payment request|requested by|collect request/i;
const ourOwnPage = /copy the upi id|pay by upi|step [12] of 2|waiting for payment|i['’]?ve paid,? send|order receipt|payment being checked|paid\? tell sneha|order kr-?\d+ is placed/i;
const upiSigns = [/\bupi\b/i, /\b(?:utr|rrn)\b/i, /transaction/i, /\bref(?:erence)?\b/i, /\bbank\b/i, /[\w.*-]{3,}@[a-z]{2,}/i];

const small = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** Paytm and some banks also write the amount in words. */
export function rupeesInWords(value: number): string {
  if (value < 20) return small[value];
  if (value < 100) return `${tens[Math.floor(value / 10)]} ${small[value % 10]}`.trim();
  const [size, name] = value < 1000 ? [100, "hundred"] : value < 100000 ? [1000, "thousand"] : [100000, "lakh"];
  return `${rupeesInWords(Math.floor(value / size))} ${name} ${rupeesInWords(value % size)}`.trim();
}

/** How many letters differ, so "5neha" and "Upadhyava" still count as the name. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const month = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
const india = 330 * 60000;

/** The payment's date and time on the screenshot, in Indian time. `minutes` is null when only a date is shown. */
function readTime(text: string, orderedAt: number) {
  const year = new Date(orderedAt + india).getUTCFullYear();
  const named = text.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?[ ,.-]*${month}[ ,.'’-]*(20\\d{2})?\\b`, "i"));
  const american = named ? null : text.match(new RegExp(`\\b${month}[ .]*(\\d{1,2})(?:st|nd|rd|th)?,?[ ]*(20\\d{2})?\\b`, "i"));
  const numeric = named || american ? null : text.match(/\b(\d{1,2})[/-](\d{1,2})[/-](20\d{2}|\d{2})\b/);
  const parts = named ? [named[1], months.indexOf(named[2].toLowerCase()), named[3]] : american ? [american[2], months.indexOf(american[1].toLowerCase()), american[3]] : numeric ? [numeric[1], Number(numeric[2]) - 1, numeric[3]] : null;
  if (!parts) return null;
  const day = Number(parts[0]), monthIndex = Number(parts[1]), written = Number(parts[2]) || 0;
  const full = written ? (written < 100 ? 2000 + written : written) : year;
  if (day < 1 || day > 31 || monthIndex < 0 || monthIndex > 11) return null;
  const clock = text.match(/\b(\d{1,2})[:.](\d{2})(?::\d{2})?\s*([ap])\.?\s?m\b/i) ?? text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  let minutes: number | null = null;
  if (clock && Number(clock[1]) < 24 && Number(clock[2]) < 60) minutes = (clock[3] ? Number(clock[1]) % 12 + (/p/i.test(clock[3]) ? 12 : 0) : Number(clock[1])) * 60 + Number(clock[2]);
  const start = Date.UTC(full, monthIndex, day) - india;
  const hour = minutes === null ? "" : `, ${Math.floor(minutes / 60) % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${minutes >= 720 ? "pm" : "am"}`;
  return { start, at: minutes === null ? null : start + minutes * 60000, label: `${day} ${months[monthIndex][0].toUpperCase()}${months[monthIndex].slice(1)} ${full}${hour}` };
}

export type ExpectedPayment = { total: number; /** When the order was placed, in milliseconds. */ orderedAt: number; payee?: { id: string; name: string } };

/**
 * Checks the text found on a payment screenshot against the order. It is strict about wrong
 * pictures, wrong amounts, old payments and payments to someone else. It can't prove that money
 * arrived, because a picture can be edited: only PhonePe shows that, so Sneha still checks.
 * `large` holds the big figures on the screen, read one by one without their ₹ sign.
 */
export function readReceiptText(text: string, { total, orderedAt, payee = shopUpi }: ExpectedPayment, large: string[] = []): ReceiptReading {
  const flat = text.replace(/\s+/g, " "), lower = flat.toLowerCase();
  // "PhonePe • 8266064457@ibl" is where Sneha's UPI ID lives, not the app the customer paid with.
  const own = flat.replace(/phone\s?pe\W{0,4}[\w.*-]+\s?@\s?\w+/gi, " ");
  const app = apps.find(([sign]) => sign.test(own))?.[1] ?? "";

  const labelled = [...flat.matchAll(/(?:UPI\s*(?:transaction|txn|ref(?:erence)?)[a-z. ]{0,12}(?:id|no|number)?|UTR(?:\s*(?:no|number|id))?|RRN|(?:bank\s*)?ref(?:erence)?\.?\s*(?:id|no|number))[^0-9a-z]{0,6}((?:\d ?){11}\d)(?!\s?\d)/gi)].map(match => match[1].replace(/\s/g, ""));
  // 12 digits starting 91 6–9 are usually a phone number with its country code.
  const loose = [...flat.matchAll(/(?:^|[^\dA-Za-z])(\d{12})(?![\dA-Za-z])/g)].map(match => match[1]).filter(value => !/^91[6-9]/.test(value));
  const candidates = [...new Set(labelled.length ? labelled : loose)];
  const reference = candidates.length === 1 ? candidates[0] : "";

  // Amounts. The ₹ sign is often read as a stray character stuck to the number, sometimes a digit.
  const wanted = String(Math.floor(total)), paise = Math.round((total % 1) * 100), numbers = flat.replace(/(\d)[,.](?=\d{3}(?!\d))/g, "$1");
  const matches = (value: string) => {
    const [rupees, decimals = "0"] = value.split(".");
    return Number(decimals.padEnd(2, "0")) === paise && (rupees === wanted || (rupees.length === wanted.length + 1 && rupees.endsWith(wanted)));
  };
  // The big figure is the amount. When it was read, it decides: elsewhere "₹80" can look like "380".
  const big = large.map(line => line.trim()).filter(line => /^\d{1,3}(?:[, ]?\d{2,3})*(?:\.\d{1,2})?$/.test(line)).map(line => Number(line.replace(/[, ]/g, "")));
  const amountSeen = big.length ? big.includes(total) : [...numbers.matchAll(/\d+(?:\.\d{1,2})?/g)].some(match => matches(match[0]))
    || lower.replace(/[^a-z]+/g, " ").replace(/ and /g, " ").includes(`${rupeesInWords(Math.floor(total))} only`);

  // Some other sum of money is written on it. ₹ is often read as one of these signs.
  const otherAmount = /(?:₹|\brs\.?|\binr)\s?\d/i.test(flat) || /(?:^|\s)[%¥€$£?XZF]\s?\d{1,3}(?:,\d{2,3})*(?:\.\d{2})?(?=\s|$)/.test(flat) || /\brupees\b.*\bonly\b/i.test(flat);

  // The shop: its UPI ID, the name on the account (with small reading mistakes), or the note with the order.
  const [first, last] = payee.name.toLowerCase().split(" "), idName = payee.id.split("@")[0], words = lower.split(/[^a-z0-9]+/);
  const payeeSeen = lower.includes(idName) || new RegExp(`${idName.slice(0, 2)}[x*•.]{2,}${idName.slice(-3)}`, "i").test(flat) || /kumaon\s?rang/i.test(flat)
    || words.some(word => distance(word, first) <= 1 && word.length >= first.length - 1) || Boolean(last && words.some(word => word.length >= 6 && distance(word, last) <= 2));

  const time = readTime(flat, orderedAt);
  const orderDay = Math.floor((orderedAt + india) / 864e5) * 864e5 - india;
  const oddTime = Boolean(time?.at && time.at < orderedAt - 10 * 60000) || Boolean(time && time.start > orderDay + 8 * 864e5);

  // A receipt has several of these at once; a chat saying "I paid Sneha 599" doesn't.
  const signs = upiSigns.filter(sign => sign.test(flat)).length + (app ? 1 : 0) + (time ? 1 : 0) + (reference ? 1 : 0);
  const finished = done.test(flat);
  const verdict = (): ReceiptReading["verdict"] => {
    if (ourOwnPage.test(flat)) return "not-receipt";
    const certain = /\b(completed|success(?:ful|fully)?|debited)\b/i.test(flat);
    if (!certain && (notDone.test(flat) || beforePaying.test(flat))) return signs > 1 || amountSeen ? "not-paid" : "not-receipt";
    if (!finished || signs < 2) return "not-receipt";
    if (!payeeSeen) return "wrong-payee";
    if (!amountSeen && (big.length || otherAmount)) return "wrong-amount";
    // Nobody can pay for an order the day before placing it.
    if (time && time.start < orderDay) return "too-old";
    return amountSeen ? "ok" : "amount-unclear";
  };
  return { verdict: verdict(), app, reference, amountSeen, payeeSeen, paidAt: time?.label ?? "", oddTime };
}
