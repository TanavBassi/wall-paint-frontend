import { Palette, Search } from 'lucide-react';
import { useState } from 'react';
import { Field } from '../components/Field';
import { ColorCard } from '../components/LibraryCards';
import { PageHeader } from '../components/PageHeader';
import { QueryView } from '../components/QueryView';
import { CardGridSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/States';
import { useColors } from '../queries';

export default function ColorsPage() {
  const colors = useColors();
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState('');
  const word = search.trim().toLowerCase();
  const tags = [...new Set(colors.data?.flatMap((c) => c.tags))].sort();
  return (
    <>
      <PageHeader
        title="Colour Library"
        text="Press the heart to keep a colour. Favourites come first in the editor."
        action={
          <Field
            label="Search colours"
            hideLabel
            icon={Search}
            type="search"
            placeholder="Name, brand or #code"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        }
      />
      {tags.length > 0 && (
        <div
          role="group"
          aria-label="Room"
          className="mb-6 flex flex-wrap gap-2"
        >
          {['', ...tags].map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === tag}
              onClick={() => setTag(name)}
              className="border-line aria-pressed:bg-brand-600 aria-pressed:border-brand-600 min-h-9 rounded-full border bg-white/70 px-4 text-sm font-medium transition hover:bg-white aria-pressed:text-white"
            >
              {name || 'All'}
            </button>
          ))}
        </div>
      )}
      <QueryView
        query={colors}
        skeleton={<CardGridSkeleton tall={false} count={8} />}
      >
        {(all) => {
          const found = all.filter(
            (c) =>
              (!tag || c.tags.includes(tag)) &&
              [c.name, c.brand, c.hex].some((text) =>
                text.toLowerCase().includes(word),
              ),
          );
          return found.length ? (
            <div className="card-grid">
              {found.map((color) => (
                <ColorCard key={color.id} color={color} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Palette}
              title={all.length ? 'No colour matches' : 'No colours yet'}
              text={
                all.length
                  ? 'Try another word, or choose "All" rooms.'
                  : 'The administrator has not added colours yet. In the editor you can already use your own colour.'
              }
            />
          );
        }}
      </QueryView>
    </>
  );
}
