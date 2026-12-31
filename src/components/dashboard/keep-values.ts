// Submits through a transition instead of <form action>, which resets the fields after every run (React 19) and would
// wipe what the user typed when the server rejects it.
export function keepValues(e: React.FormEvent<HTMLFormElement>, action: (data: FormData) => void, startTransition: React.TransitionStartFunction) {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  startTransition(() => action(data));
}
