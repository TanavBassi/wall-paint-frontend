import { ButtonLink } from '../components/Button';
import { Disclaimer } from '../components/Disclaimer';
import { Glass } from '../components/Glass';
import { PageHeader } from '../components/PageHeader';

const STEPS = [
  {
    title: 'Take a good photo',
    lines: [
      'Stand back so the whole wall is in the picture.',
      'Use daylight, and switch the flash off. The app keeps the real shadows, so even light gives the best result.',
      'White, cream and grey walls work best. On a dark wall, light colours look less real.',
    ],
  },
  {
    title: 'Upload it',
    lines: [
      'Open Create New and drop your JPG or PNG there.',
      'Give the room a name, and confirm that the photo is yours.',
    ],
  },
  {
    title: 'Mark the wall',
    lines: [
      'Corners: click each corner of the wall, then click the first one again. This is the fastest way for a flat wall.',
      'Brush: paint over the wall. Use a small brush next to edges.',
      'Erase: switch from Add to Erase to take out a lamp, a picture or a sofa.',
      'Zoom in for small places. Undo takes back the last step.',
      'Is there a second wall? Press Add wall, so each wall can have its own paint.',
    ],
  },
  {
    title: 'Paint it',
    lines: [
      'Plain is one colour. Two-tone splits the wall. Pattern adds stripes, checks and more.',
      'Matte hides the light, satin reflects a little, and glossy shines.',
      'Lower the opacity to let more of the old wall show through.',
    ],
  },
  {
    title: 'Compare, save and download',
    lines: [
      'Before / after shows a line you can drag across the photo.',
      'Save keeps the design under My Projects. Open it later to change anything.',
      'Save as copy starts a second idea without changing the first.',
      'Download gives you the picture as a JPG file.',
    ],
  },
];

export default function HowToUsePage() {
  return (
    <>
      <PageHeader
        title="How to use"
        text="Five steps from a photo to a painted wall."
        action={<ButtonLink to="/app/new">Start a design</ButtonLink>}
      />
      <ol className="max-w-3xl space-y-4">
        {STEPS.map(({ title, lines }, i) => (
          <li key={title}>
            <Glass className="flex gap-5 sm:p-6">
              <span className="text-brand-700 w-7 shrink-0 text-3xl leading-none font-bold">
                {i + 1}
              </span>
              <div>
                <h2 className="text-lg">{title}</h2>
                <ul className="marker:text-brand-400 mt-2 list-disc space-y-1.5 pl-4">
                  {lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </Glass>
          </li>
        ))}
      </ol>
      <Disclaimer className="mt-6 max-w-3xl" />
    </>
  );
}
