import { Grid2x2 } from 'lucide-react';
import { PatternCard } from '../components/LibraryCards';
import { PageHeader } from '../components/PageHeader';
import { QueryView } from '../components/QueryView';
import { CardGridSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/States';
import { usePatterns } from '../queries';

export default function PatternsPage() {
  const patterns = usePatterns();
  return (
    <>
      <PageHeader
        title="Designs & Patterns"
        text="In the editor you can change the colours and the size of a pattern."
      />
      <QueryView
        query={patterns}
        skeleton={<CardGridSkeleton tall={false} count={8} />}
      >
        {(all) =>
          all.length ? (
            <div className="card-grid">
              {all.map((pattern) => (
                <PatternCard key={pattern.id} pattern={pattern} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Grid2x2}
              title="No patterns yet"
              text="The administrator has not added patterns yet. Plain and two-tone walls already work."
            />
          )
        }
      </QueryView>
    </>
  );
}
