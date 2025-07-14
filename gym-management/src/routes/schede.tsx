import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/schede')({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/schede"!</div>;
}
