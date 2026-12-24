import { Images, type LucideIcon, Palette, Save } from 'lucide-react';
import type { ReactNode } from 'react';
import { CompareSlider } from '../components/CompareSlider';
import { Logo } from '../components/Logo';
import { RoomScene } from '../components/RoomScene';

const POINTS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Images,
    title: 'Upload Your Room',
    text: 'Use a real photo of your space',
  },
  {
    icon: Palette,
    title: 'Try Paint Colours',
    text: 'Explore shades and designs',
  },
  {
    icon: Save,
    title: 'Compare & Save',
    text: 'Preview, save, and download your designs',
  },
];

/** The two-sided page for logging in and signing up. */
export function AuthLayout({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh bg-white/55 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="from-brand-100 to-brand-200 relative hidden flex-col overflow-hidden rounded-tr-[4rem] rounded-br-[14rem] bg-linear-to-b px-12 py-10 lg:flex xl:px-16">
        <CompareSlider
          start={62}
          className="absolute! inset-x-0 top-20 h-[52%] [mask-image:linear-gradient(transparent,black_18%,black_78%,transparent)]"
          before={<RoomScene wall="#cfcbd3" className="size-full" />}
          after={<RoomScene wall="#8b5cd6" className="size-full" />}
        />
        <div className="relative w-fit">
          <Logo />
        </div>
        <div className="relative mt-auto max-w-md">
          <h2 className="text-4xl leading-[1.12] xl:text-5xl">
            Visualize Your
            <span className="text-brand-700 block">Dream Walls</span>
          </h2>
          <p className="text-muted mt-4 text-lg">
            Upload your room, try paint colours and designs, and make confident
            decor decisions.
          </p>
          <ul className="mt-7 space-y-4">
            {POINTS.map(({ icon: Icon, title: name, text: line }) => (
              <li key={name} className="flex items-center gap-4">
                <span className="text-brand-700 grid size-12 shrink-0 place-items-center rounded-xl border border-white/70 bg-white/45">
                  <Icon size={24} aria-hidden />
                </span>
                <span>
                  <strong className="block font-semibold">{name}</strong>
                  <span className="text-muted text-sm">{line}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="relative flex flex-col justify-center overflow-hidden px-6 py-10">
        <svg
          aria-hidden
          viewBox="0 0 220 180"
          className="text-brand-300/70 absolute top-0 right-0 w-44 sm:w-56"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
        >
          <path d="M70 34L240 -30" strokeWidth="20" />
          <path d="M44 66L250 -8" strokeWidth="17" opacity="0.8" />
          <path d="M66 88L250 22" strokeWidth="22" opacity="0.65" />
          <path d="M96 112L250 56" strokeWidth="15" opacity="0.75" />
          <path d="M124 134L250 88" strokeWidth="11" opacity="0.5" />
        </svg>
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl">{title}</h1>
          <p className="text-muted mt-2 mb-8">{text}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
