export function Initials({ name }: { name?: string }) {
  const letters = name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  return (
    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-50 text-sm font-bold text-electric">
      {letters || '–'}
    </span>
  );
}
