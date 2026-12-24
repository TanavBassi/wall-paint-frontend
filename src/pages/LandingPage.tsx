import { useState } from 'react';
import { Link } from 'react-router';
import { useToken } from '../api/token';
import { ButtonLink } from '../components/Button';
import { CompareSlider } from '../components/CompareSlider';
import { Disclaimer } from '../components/Disclaimer';
import { Glass } from '../components/Glass';
import { Logo } from '../components/Logo';
import { RoomScene } from '../components/RoomScene';

const COLORS = [
  { name: 'Violet', hex: '#8b5cd6' },
  { name: 'Lilac Haze', hex: '#b9acd0' },
  { name: 'Rose Dust', hex: '#d3a19d' },
  { name: 'Clay Pot', hex: '#b8623f' },
  { name: 'Marigold', hex: '#e3a32c' },
  { name: 'Sage Leaf', hex: '#93a586' },
  { name: 'Bottle Green', hex: '#23503f' },
  { name: 'Harbour', hex: '#2f5d86' },
];

const STEPS = [
  {
    title: 'Upload your room',
    text: 'Take a photo of the room you want to paint, or use one you have. JPG and PNG both work.',
  },
  {
    title: 'Mark the wall',
    text: 'Brush over it or click its corners. Made a mistake? Erase it or press undo.',
  },
  {
    title: 'Try paint on it',
    text: 'Pick a colour, two tones or a pattern. Change it as often as you like.',
  },
  {
    title: 'Compare and save',
    text: 'Slide between before and after, save your favourites and download the picture.',
  },
];

export default function LandingPage() {
  const [color, setColor] = useState(COLORS[0]);
  const loggedIn = useToken() !== null;
  const start = loggedIn ? '/app' : '/register';

  return (
    <div className="mx-auto max-w-[88rem] px-3 pb-6 sm:px-5">
      <header className="glass rounded-card sticky top-3 z-20 mt-3 flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Logo />
        <nav aria-label="Account" className="flex gap-2">
          {loggedIn ? (
            <ButtonLink to="/app">Open dashboard</ButtonLink>
          ) : (
            <>
              <ButtonLink to="/login" variant="ghost">
                Log in
              </ButtonLink>
              <ButtonLink to="/register" className="hidden sm:inline-flex">
                Sign up
              </ButtonLink>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="relative mt-3 flex min-h-[calc(100dvh-7rem)] flex-col justify-between gap-6 overflow-hidden rounded-[2rem] p-4 sm:p-8 lg:min-h-[41rem]">
          <RoomScene wall={color.hex} className="absolute inset-0 size-full" />
          <Glass className="relative max-w-xl p-6 sm:p-9">
            <h1 className="text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
              See the colour before you paint the wall
            </h1>
            <p className="text-ink/80 mt-5 text-lg">
              Upload a photo of your room, mark the walls and try as many
              colours as you like. The shadows in your photo stay, so it looks
              like your room and not like a cut-out.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink to={start}>
                {loggedIn ? 'Go to my designs' : 'Start with a photo'}
              </ButtonLink>
              <ButtonLink to="#how" variant="outline">
                How it works
              </ButtonLink>
            </div>
          </Glass>

          <Glass className="relative w-full self-end p-4 sm:w-auto">
            <p className="mb-3 text-sm" aria-live="polite">
              Paint this wall: <strong>{color.name}</strong>
            </p>
            <div className="grid grid-cols-8 gap-2 sm:gap-2.5">
              {COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  aria-label={c.name}
                  aria-pressed={c === color}
                  onClick={() => setColor(c)}
                  style={{ background: c.hex }}
                  className="aria-pressed:ring-brand-700 aspect-square w-full rounded-xl border-2 border-white shadow transition hover:-translate-y-0.5 aria-pressed:ring-3 sm:size-11"
                />
              ))}
            </div>
          </Glass>
        </section>

        <section id="how" className="scroll-mt-28 px-2 py-20">
          <h2 className="max-w-2xl text-3xl sm:text-4xl">
            From photo to finished wall in four steps
          </h2>
          <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ title, text }, i) => (
              <li key={title} className="border-brand-300 border-t-2 pt-5">
                <span className="text-brand-700 text-3xl font-bold">
                  {i + 1}
                </span>
                <h3 className="mt-2 text-lg">{title}</h3>
                <p className="text-muted mt-1.5">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid items-center gap-8 lg:grid-cols-[1.5fr_1fr]">
          <CompareSlider
            className="aspect-4/3 rounded-[2rem] sm:aspect-16/10"
            before={<RoomScene wall="#cfcbd3" className="size-full" />}
            after={<RoomScene wall={color.hex} className="size-full" />}
          />
          <div className="px-2">
            <h2 className="text-3xl sm:text-4xl">
              Drag the line. That is the whole decision.
            </h2>
            <p className="text-muted mt-4 text-lg">
              Your old wall is on one side and the new one on the other. Keep
              several designs for the same photo and choose when you are ready.
            </p>
            <ButtonLink to={start} className="mt-7">
              {loggedIn ? 'Open my dashboard' : 'Create a free account'}
            </ButtonLink>
          </div>
        </section>
      </main>

      <footer className="border-line mt-20 flex flex-col gap-4 border-t px-2 pt-6 sm:flex-row sm:items-start sm:justify-between">
        <Disclaimer className="max-w-2xl" />
        <Link
          to="/admin/login"
          className="text-muted hover:text-brand-700 text-sm font-medium whitespace-nowrap underline-offset-4 hover:underline"
        >
          Admin login
        </Link>
      </footer>
    </div>
  );
}
