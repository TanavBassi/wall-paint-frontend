import { Heart } from 'lucide-react';
import { ButtonLink } from '../components/Button';
import { ColorCard, PatternCard } from '../components/LibraryCards';
import { PageHeader } from '../components/PageHeader';
import { QueryView } from '../components/QueryView';
import { CardGridSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/States';
import { useColors, useMe, usePatterns } from '../queries';

export default function FavoritesPage() {
  const { data: me } = useMe();
  const colors = useColors();
  const patterns = usePatterns();
  const skeleton = <CardGridSkeleton tall={false} count={4} />;
  return (
    <>
      <PageHeader
        title="Favourites"
        text="The colours and patterns you marked with a heart."
      />
      <QueryView query={colors} skeleton={skeleton}>
        {(allColors) => (
          <QueryView query={patterns} skeleton={skeleton}>
            {(allPatterns) => {
              const myColors = allColors.filter((c) =>
                me?.favoriteColors.includes(c.id),
              );
              const myPatterns = allPatterns.filter((p) =>
                me?.favoritePatterns.includes(p.id),
              );
              if (!myColors.length && !myPatterns.length)
                return (
                  <EmptyState
                    icon={Heart}
                    title="No favourites yet"
                    text="Press the heart on a colour or pattern to find it here again."
                    action={
                      <ButtonLink to="/app/colors">Browse colours</ButtonLink>
                    }
                  />
                );
              return (
                <div className="space-y-9">
                  {myColors.length > 0 && (
                    <section>
                      <h2 className="mb-4 text-xl">Colours</h2>
                      <div className="card-grid">
                        {myColors.map((color) => (
                          <ColorCard key={color.id} color={color} />
                        ))}
                      </div>
                    </section>
                  )}
                  {myPatterns.length > 0 && (
                    <section>
                      <h2 className="mb-4 text-xl">Patterns</h2>
                      <div className="card-grid">
                        {myPatterns.map((pattern) => (
                          <PatternCard key={pattern.id} pattern={pattern} />
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              );
            }}
          </QueryView>
        )}
      </QueryView>
    </>
  );
}
