import { Star } from 'lucide-react';
import { type SyntheticEvent, useState } from 'react';
import { Button } from '../components/Button';
import { TextArea } from '../components/Field';
import { Glass } from '../components/Glass';
import { PageHeader } from '../components/PageHeader';
import { cx } from '../lib/cx';
import { useSendFeedback } from '../queries';

const WORDS = ['Very bad', 'Bad', 'Okay', 'Good', 'Very good'];

export default function FeedbackPage() {
  const send = useSendFeedback();
  const [rating, setRating] = useState(0);
  const onSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const comment = String(new FormData(form).get('comment')).trim();
    send.mutate(
      { rating, comment },
      {
        onSuccess: () => {
          form.reset();
          setRating(0);
        },
      },
    );
  };
  return (
    <>
      <PageHeader
        title="Feedback"
        text="Tell us what works and what does not. The administrator reads it."
      />
      <Glass className="max-w-xl sm:p-7">
        <form onSubmit={onSubmit} className="space-y-5">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">
              How do you like the app?
            </legend>
            <div className="flex items-center gap-1">
              {WORDS.map((word, i) => (
                <label
                  key={word}
                  title={word}
                  className="has-focus-visible:outline-brand-400 rounded-lg p-1 has-focus-visible:outline-3"
                >
                  <input
                    type="radio"
                    name="rating"
                    className="sr-only"
                    aria-label={`${i + 1} out of 5, ${word}`}
                    checked={rating === i + 1}
                    onChange={() => setRating(i + 1)}
                  />
                  <Star
                    size={32}
                    className={cx(
                      i < rating
                        ? 'fill-brand-600 text-brand-600'
                        : 'text-brand-300',
                    )}
                  />
                </label>
              ))}
              <span className="text-muted ml-2 text-sm">
                {WORDS[rating - 1]}
              </span>
            </div>
          </fieldset>
          <TextArea
            label="Comment (optional)"
            name="comment"
            rows={5}
            maxLength={1000}
          />
          <Button type="submit" disabled={!rating} loading={send.isPending}>
            Send feedback
          </Button>
        </form>
      </Glass>
    </>
  );
}
