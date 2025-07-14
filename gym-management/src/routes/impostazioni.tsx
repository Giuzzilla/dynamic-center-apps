import '../styles/index.css';
import { useMutation } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { Button } from 'antd';
import { queryClient } from '@/main';
import { customersQueryOptions } from '@/queries/clienti';
import { commands } from '../bindings';

export const Route = createFileRoute('/impostazioni')({
  component: Clienti,
});

function Clienti() {
  async function greet() {
    alert(await commands.greet());
  }

  const { mutate: importDbf, status } = useMutation({
    mutationFn: () => commands.importDbf(),
    onSuccess: (data) => {
      if (data.status === 'error') {
        alert(
          `Errore durante l'importazione del file PAL.DBF (riportare a Giulio): ${data.error}`,
        );
        return;
      }
      alert('File PAL.DBF importato con successo!');

      queryClient.invalidateQueries(customersQueryOptions);
    },
  });

  return (
    <>
      <Button onClick={greet}>Test server</Button>

      <Button disabled={status === 'pending'} onClick={() => importDbf()}>
        Importa PAL.DBF
      </Button>
    </>
  );
}
