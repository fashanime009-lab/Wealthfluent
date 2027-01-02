// The replies behind the message maker in "How to say no when family or
// friends ask for money". Plain English with no slang, so they work in any country.

export const WHO = [
  { id: "friend", label: "A friend" },
  { id: "relative", label: "A relative" },
  { id: "colleague", label: "Someone at work" },
  { id: "owes", label: "Someone who still owes me" },
  { id: "parents", label: "My parents, for someone else" },
];

export const LENGTHS = [
  { id: "warm", label: "Warm" },
  { id: "short", label: "Short" },
];

export const OFFERS = [
  { id: "none", label: "Nothing else" },
  { id: "time", label: "My time" },
  { id: "gift", label: "A small gift" },
];

const TEXT = {
  friend: {
    open: "Thanks for trusting me with this. I know it isn't easy to ask.",
    no: "I can't lend you the money, and I'd rather tell you now than keep you waiting.",
    again: "My answer is still no, and talking about it again won't change it. I hope we can leave it there. How are you otherwise?",
  },
  relative: {
    open: "I'm glad you told me, and I'm sorry things are hard right now.",
    no: "I won't be able to lend the money. I'm saying it clearly so you can plan.",
    again: "I understand it's urgent, but my answer is the same. It wouldn't be fair to give you false hope.",
  },
  colleague: {
    open: "Thanks for asking me directly.",
    no: "I keep money out of work friendships, so it's a no from me.",
    again: "It's still a no from me, sorry. See you at work.",
  },
  owes: {
    open: "I hope things get easier for you soon.",
    no: "I can't give more while the earlier amount is still open. Let's settle that first.",
    again: "Let's close the earlier one first. What date works for you?",
  },
  parents: {
    open: "I know you want to help them, and I respect that.",
    no: "I won't be lending money for this. Please don't promise it for me.",
    again: "I've thought about it and I've decided. If they ask you again, please tell them to talk to me directly.",
  },
  time: "If it helps, we can sit together and look for another way.",
  gift: "I can give a small amount as a gift, not a loan. It doesn't need to come back.",
};

// A gift on top of an unpaid loan only muddies the old one.
export const offersFor = (who) => (who === "owes" ? OFFERS.filter((o) => o.id !== "gift") : OFFERS);

export function writeReply({ who, length, offer }) {
  const allowed = offersFor(who).some((o) => o.id === offer) ? offer : "none";
  return {
    first: [length === "warm" && TEXT[who].open, TEXT[who].no, TEXT[allowed]].filter(Boolean).join(" "),
    again: TEXT[who].again,
  };
}
