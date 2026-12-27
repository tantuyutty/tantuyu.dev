import { instrumentSerif, notoSerifTC } from "@/app/fonts";
import { ContactLink } from "@/components/ContactLink";
import { HolidayAvatar } from "@/components/HolidayAvatar";
import { SpotifyStatus } from "@/components/SpotifyStatus";

const entranceClassName =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:blur-in-[4px] motion-safe:slide-in-from-bottom-2 motion-safe:[animation-duration:300ms] motion-safe:fill-mode-backwards";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-start gap-12 px-6 pt-16 pb-6 sm:pt-28 lg:pt-52">
      <div
        id="author"
        className={`${entranceClassName} flex w-full items-center gap-[clamp(0.75rem,2.4vw,1.5rem)]`}
      >
        <HolidayAvatar />
        <h1
          className={`${instrumentSerif.className} shrink-0 text-[clamp(2.25rem,6vw,3.75rem)] leading-none`}
        >
          tantuyu
        </h1>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="444"
          height="38"
          viewBox="0 0 444 38"
          fill="none"
          aria-hidden="true"
          className="h-auto min-w-0"
        >
          <path
            d="M0.189209 23.2137C183.603 -12.1306 253.205 6.81335 279.81 23.2137C307.734 38.2751 355.613 47.4124 375.159 15.6829C394.705 -16.0467 432.406 11.8339 443.189 23.2137"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            className="stroke-muted-foreground"
          />
        </svg>
      </div>

      <div
        id="intro"
        className={`${entranceClassName} ${notoSerifTC.className} leading-9 motion-safe:[animation-delay:100ms]`}
      >
        <p>我還看不懂很多東西，可能是因為彈塗魚眼凸吧。</p>
        <p>陪我看台灣喜劇跟漫才 :)</p>
        <p>這裡不知道要寫什麼哈哈ㄏㄚ</p>
      </div>

      <div
        id="contact"
        className="flex max-w-full flex-wrap items-center gap-3"
      >
        <ContactLink
          link={"https://github.com/tantuyutty"}
          label="GitHub"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="size-8"
              viewBox="0 0 24 24"
            >
              <path
                fill="currentColor"
                d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33s1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2"
              />
            </svg>
          }
          className={`${entranceClassName} ${instrumentSerif.className} motion-safe:[animation-delay:200ms]`}
        />
        <ContactLink
          label="Discord"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="size-8"
              viewBox="0 0 24 24"
            >
              <path
                fill="currentColor"
                d="M18.59 5.89c-1.23-.57-2.54-.99-3.92-1.23c-.17.3-.37.71-.5 1.04c-1.46-.22-2.91-.22-4.34 0c-.14-.33-.34-.74-.51-1.04c-1.38.24-2.69.66-3.92 1.23c-2.48 3.74-3.15 7.39-2.82 10.98c1.65 1.23 3.24 1.97 4.81 2.46c.39-.53.73-1.1 1.03-1.69c-.57-.21-1.11-.48-1.62-.79c.14-.1.27-.21.4-.31c3.13 1.46 6.52 1.46 9.61 0c.13.11.26.21.4.31c-.51.31-1.06.57-1.62.79c.3.59.64 1.16 1.03 1.69c1.57-.49 3.17-1.23 4.81-2.46c.39-4.17-.67-7.78-2.82-10.98Zm-9.75 8.78c-.94 0-1.71-.87-1.71-1.94s.75-1.94 1.71-1.94s1.72.87 1.71 1.94c0 1.06-.75 1.94-1.71 1.94m6.31 0c-.94 0-1.71-.87-1.71-1.94s.75-1.94 1.71-1.94s1.72.87 1.71 1.94c0 1.06-.75 1.94-1.71 1.94"
              />
            </svg>
          }
          className={`${entranceClassName} ${instrumentSerif.className} motion-safe:[animation-delay:300ms]`}
          copiable
          copyText="tantuyutty"
        />
        <SpotifyStatus />
      </div>
    </main>
  );
}
