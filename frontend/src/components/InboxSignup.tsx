import { LogoMark } from "@/components/brand/Logo";
import { SubscribeForm } from "@/components/SubscribeForm";
import { Reveal } from "@/components/ui";
import { cn } from "@/lib/utils";

/** The competition: sender, subject, time. Pure set dressing, so hidden from assistive tech. */
const ABOVE = [
  ["Every app ever", "We’ve updated our privacy policy", "08:12"],
  ["Calendar", "Meeting to plan the meeting", "08:47"],
];
const BELOW = [
  ["A shop, once", "Your cart misses you", "09:30"],
  ["Someone in sales", "RE: RE: RE: Just circling back", "10:05"],
  ["Accounts", "Invoice_final_FINAL_v3.pdf", "10:41"],
];

function Clutter({ rows, className }: { rows: string[][]; className?: string }) {
  return (
    <ul aria-hidden className={cn("select-none", className)}>
      {rows.map(([from, subject, time]) => (
        <li
          key={subject}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 border-t border-fg/20 px-2 py-[clamp(0.7rem,1.7svh,1.15rem)] text-fg/80 sm:px-8 md:grid-cols-[13rem_minmax(0,1fr)_auto]"
        >
          <span className="hidden truncate md:block">{from}</span>
          <span className="truncate">{subject}</span>
          <span className="font-mono text-meta">{time}</span>
        </li>
      ))}
    </ul>
  );
}

/** Newsletter sign-off: an inbox full of noise with one letter worth opening, which is the sign-up form. */
export function InboxSignup({ source }: { source: string }) {
  return (
    <section
      className="section screen theme-orange relative overflow-hidden border-t-0"
      aria-labelledby="subscribe-cta"
    >
      <Reveal className="wrap contact-stagger">
        <h2
          id="subscribe-cta"
          className="rise text-[clamp(3rem,13vw,6rem)] font-medium leading-[0.95] tracking-[-0.05em] md:whitespace-nowrap md:text-[min(7.3vw,6.9rem)]"
        >
          Don’t miss <span className="soft">the next one.</span>
        </h2>

        <div className="mt-[clamp(1.75rem,5svh,3.5rem)]">
          <Clutter rows={ABOVE} className="[mask-image:linear-gradient(to_bottom,transparent_-60%,black)]" />
          <div
            className="rise theme-light relative z-10 my-1 grid items-center gap-x-10 gap-y-6 rounded-[1.5rem] p-5 shadow-[0_2.5rem_4.5rem_-1.75rem_rgb(60_18_0/0.75)] sm:p-8 lg:-mx-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:px-14 lg:py-10"
            style={{ animationDelay: "350ms" }}
          >
            <div className="flex items-start gap-4 sm:gap-5">
              <span className="relative flex size-14 shrink-0 items-center justify-center rounded-full bg-[rgb(17_17_19)] sm:size-16">
                <LogoMark className="size-8 sm:size-9" />
                <span
                  aria-hidden
                  className="absolute right-0 top-0 size-4 rounded-full border-[3px] border-base bg-accent"
                />
              </span>
              <div className="min-w-0">
                <p className="flex items-baseline gap-3 text-fg-2">
                  Saad Mazhar <span className="font-mono text-meta text-fg-3">now</span>
                </p>
                <p className="mt-1 text-[1.5rem] font-medium leading-tight tracking-[-0.025em] sm:text-[1.875rem]">
                  The one worth opening
                </p>
                <p className="mt-2 text-fg-2">A couple of short, practical issues a month, at most.</p>
              </div>
            </div>
            <SubscribeForm compact source={source} />
          </div>
          <Clutter
            rows={BELOW}
            className="[&>li:first-child]:border-t-0 [mask-image:linear-gradient(to_bottom,black_30%,transparent_125%)]"
          />
        </div>
      </Reveal>
    </section>
  );
}
