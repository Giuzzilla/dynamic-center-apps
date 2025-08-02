import '../styles/index.css';
import { useMutation } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { Button, Modal } from 'antd';
import { queryClient } from '@/main';
import { customersQueryOptions } from '@/queries/customers';
import { commands } from '../bindings';

const { confirm } = Modal;

export const Route = createFileRoute('/impostazioni')({
  component: Clienti,
});

function Clienti() {
  async function greet() {
    alert(await commands.greet());
  }

  const { mutate: importDbf, status: importDbfStatus } = useMutation({
    mutationFn: () => commands.importDbf(),
    onSuccess: (data) => {
      if (data.status === 'error') {
        alert(
          `Errore durante l'importazione del file PAL.DBF (riportare a Giulio o verificare di non aver già importato): ${data.error}`,
        );
        return;
      }
      alert('File PAL.DBF importato con successo!');

      queryClient.invalidateQueries(customersQueryOptions);
    },
  });

  const { mutate: deleteCustomers, status: deleteStatus } = useMutation({
    mutationFn: () => commands.deleteAllCustomers(),
    onSuccess: (data) => {
      if (data.status === 'error') {
        alert(
          `Errore durante l'eliminazione di tutti i clienti (riportare a Giulio): ${data.error}`,
        );
        return;
      }
      alert('Tutti i clienti sono stati eliminati!');

      queryClient.invalidateQueries(customersQueryOptions);
    },
  });

  return (
    <div className="flex flex-col gap-4">
      <h1>Impostazioni</h1>
      <div className="flex  gap-4">
        <Button onClick={greet}>Test server</Button>

        <Button
          disabled={importDbfStatus === 'pending'}
          onClick={() => importDbf()}
        >
          Importa PAL.DBF
        </Button>

        <Button
          type="primary"
          disabled={deleteStatus === 'pending'}
          danger
          onClick={() =>
            confirm({
              title: 'Sei VERAMENTE sicuro di voler eliminare tutti i clienti?',
              content:
                "Questa azione eliminera tutti i clienti dal database dell'applicazione, ma non eliminerà file DBF o altro. Può servire solo per test di import iniziali.",
              onOk: () => deleteCustomers(),
              okType: 'danger',
            })
          }
        >
          Elimina tutti i clienti
        </Button>
      </div>
    </div>
  );
}
