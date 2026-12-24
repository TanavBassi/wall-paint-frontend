import type { SyntheticEvent } from 'react';
import type { Settings } from '../../api/types';
import { Button } from '../../components/Button';
import { Checkbox, Field, TextArea } from '../../components/Field';
import { Glass } from '../../components/Glass';
import { PageHeader } from '../../components/PageHeader';
import { QueryView } from '../../components/QueryView';
import { FormSkeleton } from '../../components/Skeleton';
import { useSaveSettings, useSettings } from '../../queries';

function SettingsForm({ settings }: { settings: Settings }) {
  const save = useSaveSettings();
  const onSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    save.mutate({
      registrationOpen: form.has('registrationOpen'),
      maxUploadMb: Number(form.get('maxUploadMb')),
      maxProjectsPerPhoto: Number(form.get('maxProjectsPerPhoto')),
      disclaimer: String(form.get('disclaimer')).trim(),
    });
  };
  return (
    <Glass className="max-w-2xl sm:p-7">
      <form onSubmit={onSubmit} className="space-y-5">
        <Checkbox
          name="registrationOpen"
          label="New users can sign up"
          defaultChecked={settings.registrationOpen}
        />
        <Field
          label="Largest photo in MB"
          name="maxUploadMb"
          type="number"
          min={1}
          max={10}
          defaultValue={settings.maxUploadMb}
          hint="From 1 to 10."
          required
        />
        <Field
          label="Designs per photo"
          name="maxProjectsPerPhoto"
          type="number"
          min={1}
          max={100}
          defaultValue={settings.maxProjectsPerPhoto}
          hint="From 1 to 100."
          required
        />
        <TextArea
          label="Notice about real results"
          name="disclaimer"
          rows={4}
          maxLength={500}
          defaultValue={settings.disclaimer}
          hint="Users see this next to every painted wall."
          required
        />
        <Button type="submit" loading={save.isPending}>
          Save settings
        </Button>
      </form>
    </Glass>
  );
}

export default function SettingsPage() {
  const settings = useSettings();
  return (
    <>
      <PageHeader title="Settings" text="These apply to all users at once." />
      <QueryView query={settings} skeleton={<FormSkeleton />}>
        {(data) => <SettingsForm settings={data} />}
      </QueryView>
    </>
  );
}
