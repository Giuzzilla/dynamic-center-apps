import { createFileRoute } from '@tanstack/react-router'
import Clienti from './clienti'

export const Route = createFileRoute('/')({
  component: Index,
})

function Index() {
  return <Clienti />;
}
