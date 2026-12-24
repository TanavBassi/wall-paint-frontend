import { useEffect, useState } from 'react';

/** An address for a file in memory, so an <img> can show it. It is given back when no longer needed. */
export function useObjectUrl(file: Blob | undefined): string | undefined {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!file) return;
    const address = URL.createObjectURL(file);
    // The address belongs to this effect, which also has to give it back.
    // oxlint-disable-next-line react/set-state-in-effect
    setUrl(address);
    return () => {
      URL.revokeObjectURL(address);
      setUrl(undefined);
    };
  }, [file]);
  return url;
}
