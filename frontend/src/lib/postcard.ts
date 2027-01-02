/** Ways to start a message, offered on the contact postcard. */
export const OPENERS = [
  {
    topic: "AI & product craft",
    chip: "AI & product",
    text: "Hi Saad, I’m building something with AI and could use a second pair of eyes on it.",
  },
  {
    topic: "Founder & builder notes",
    chip: "Founder talk",
    text: "Hi Saad, I’m starting something of my own and would love to compare notes.",
  },
  {
    topic: "Student & community initiatives",
    chip: "Student events",
    text: "Hi Saad, we’re planning something for students. Would you be up for hosting or speaking?",
  },
  {
    topic: "Random rabbit holes",
    chip: "Random",
    text: "Hi Saad, this is a bit random, but have you ever wondered why",
  },
] as const;

/** Opens the visitor's own email app with the card's message in it. */
export function mailLink(email: string, message: string): string {
  const body = message.trim();
  const subject = OPENERS.find((o) => body.startsWith(o.text))?.topic ?? "A postcard from your website";
  return `mailto:${email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
}
