import { Button, ButtonLink } from '../components/Button';
import { Glass } from '../components/Glass';
import type { ReactNode } from 'react';

const Message = ({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action: ReactNode;
}) => (
  <main className="grid min-h-dvh place-items-center p-4">
    <Glass className="max-w-md p-10 text-center">
      <h1 className="text-2xl">{title}</h1>
      <p className="text-muted mt-2 mb-6">{text}</p>
      {action}
    </Glass>
  </main>
);

export const NotFoundPage = () => (
  <Message
    title="This page does not exist"
    text="The address may be wrong, or the page was moved."
    action={<ButtonLink to="/">Go to the home page</ButtonLink>}
  />
);

/** Shown when a page breaks, for example when a new version of the website was just published. */
export const CrashPage = () => (
  <Message
    title="This page stopped working"
    text="Loading it again usually fixes this. Unsaved designs are kept in this browser."
    action={
      <Button onClick={() => window.location.reload()}>Load again</Button>
    }
  />
);
