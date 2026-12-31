import { Button, RisingWords } from "@/components/ui";
import figure from "@/assets/about-open-arms.webp";
import figureSmall from "@/assets/about-open-arms-1100.webp";

/**
 * The About page's opening poster: arms wide open across the screen, the greeting resting on them either side
 * of the head and the copy hanging beneath. In the `poster` layout every piece is placed as a share of the
 * photo, so they hold together at any size; narrower or taller screens stack the words above it.
 */
export function AboutHero() {
  return (
    <section
      aria-labelledby="about-heading"
      className="theme-orange relative -mt-[4.5rem] flex min-h-[100svh] flex-col overflow-hidden lg:-mt-[5.5rem]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[repeating-conic-gradient(from_4deg_at_50%_72%,rgb(255_122_46/0.6)_0deg_7deg,transparent_7deg_14deg)] [mask-image:radial-gradient(circle_at_50%_72%,black,transparent_75%)]"
      />
      <div className="relative flex flex-1 flex-col poster:mx-auto poster:mt-auto poster:block poster:aspect-[2000/921] poster:w-[min(94vw,calc((100svh-5.5rem)*2.1716))] poster:flex-none poster:[container-type:inline-size]">
        <div className="gutter flex flex-col gap-6 pt-28 sm:pt-32 poster:static poster:!block poster:!p-0">
          <h1
            id="about-heading"
            className="text-[clamp(3.5rem,18.5vw,7rem)] font-medium leading-[0.92] tracking-[-0.05em] sm:flex sm:gap-[0.24em] sm:text-[13.4vw] sm:leading-none poster:!text-[11cqw]"
          >
            <span className="block whitespace-nowrap poster:absolute poster:right-[57.2%] poster:top-[17%]">
              <RisingWords text="Hey, I’m" />
            </span>{" "}
            <span className="block whitespace-nowrap text-white poster:absolute poster:left-[57.6%] poster:top-[17%]">
              <RisingWords text="Saad!" from={2} />
            </span>
          </h1>

          <div className="flex max-w-[36rem] animate-rise flex-col gap-[0.6em] [animation-delay:350ms] poster:absolute poster:left-[3.5%] poster:top-[65%] poster:w-[32%] poster:max-w-none">
            <p className="text-[1.375rem] font-medium leading-tight tracking-[-0.02em] sm:text-[1.75rem] poster:!text-[max(1.25rem,1.9cqw)]">
              I have a habit of turning “wouldn’t it be cool if…” into actual projects.
            </p>
            <p className="hidden leading-normal sm:block sm:text-body-l poster:!text-[max(0.9375rem,1.2cqw)] poster:!leading-normal">
              Sometimes it’s a startup, sometimes it’s 2 AM and I’m building something that probably doesn’t
              need to exist (yet).
            </p>
          </div>

          <div className="flex max-w-[36rem] animate-rise flex-col items-start gap-5 [animation-delay:450ms] poster:absolute poster:left-[65%] poster:top-[65%] poster:w-[31.5%] poster:max-w-none poster:gap-[1.6cqw]">
            <p className="text-body-l leading-normal poster:!text-[max(0.9375rem,1.2cqw)] poster:!leading-normal">
              I’m a developer, entrepreneur and Computer Science undergraduate from Colombo, Sri Lanka. A
              little bit of everything, and a lot of curiosity.
            </p>
            <Button to="/contact" size="lg" className="bg-fg text-white hover:bg-white hover:text-fg">
              Say hello
            </Button>
          </div>
        </div>

        <img
          src={figure}
          srcSet={`${figureSmall} 1100w, ${figure} 2000w`}
          sizes="(min-width: 1100px) 94vw, 170vw"
          width={2000}
          height={921}
          alt="Saad Mazhar smiling on stage with his arms wide open"
          fetchPriority="high"
          // Wider than a phone, so the hands run off both edges.
          className="pointer-events-none relative left-1/2 mt-auto h-auto w-[175vw] max-w-none -translate-x-1/2 pt-4 md:w-[125vw] poster:absolute poster:!inset-0 poster:!size-full poster:!translate-x-0 poster:!pt-0"
        />
      </div>
    </section>
  );
}
