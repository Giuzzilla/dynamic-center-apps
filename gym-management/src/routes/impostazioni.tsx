import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { useMutation } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { Button, Modal } from 'antd';
import { DotIcon } from 'lucide-react';
import { useState } from 'react';
import { useAppForm } from '@/hooks/app-form';
import {
  customersQueryKey,
  subscriptionsQueryKey,
} from '@/queries/collections';
import {
  useCreateGadgetType,
  useDeleteGadgetType,
  useEditGadgetType,
  useGadgetTypes,
} from '@/queries/gadgets';
import {
  useCreateSubscriptionType,
  useDeleteSubscriptionType,
  useEditSubscriptionType,
  useSubscriptionTypes,
} from '@/queries/subscription_types';
import { queryClient } from '@/query-client';
import {
  commands,
  type GadgetTypeDTO,
  type SubscriptionTypeDTO,
} from '../bindings';
import '../styles/index.css';

const { confirm } = Modal;

export const Route = createFileRoute('/impostazioni')({
  component: Clienti,
});

function Clienti() {
  async function greet() {
    alert(await commands.greet());
  }

  const { data: subscriptionTypes } = useSubscriptionTypes();
  const { mutateAsync: createSubscriptionType } = useCreateSubscriptionType();
  const { mutateAsync: editSubscriptionType } = useEditSubscriptionType();
  const { mutateAsync: deleteSubscriptionType } = useDeleteSubscriptionType();

  const [addingSubType, setAddingSubType] = useState(false);
  const [editingSubType, setEditingSubType] =
    useState<SubscriptionTypeDTO | null>(null);

  const createSubTypeForm = useAppForm({
    defaultValues: { can_have_days: false } as Omit<SubscriptionTypeDTO, 'id'>,
    onSubmit: async ({ value }) => {
      await createSubscriptionType(value);
      createSubTypeForm.reset();
      setAddingSubType(false);
    },
  });

  const editSubTypeForm = useAppForm({
    defaultValues: editingSubType as SubscriptionTypeDTO,
    onSubmit: async ({ value }) => {
      await editSubscriptionType(value);
      editSubTypeForm.reset();
      setEditingSubType(null);
    },
  });

  const { data: gadgetTypes } = useGadgetTypes();
  const { mutateAsync: createGadgetType } = useCreateGadgetType();
  const { mutateAsync: editGadgetType } = useEditGadgetType();
  const { mutateAsync: deleteGadgetType } = useDeleteGadgetType();

  const [addingGadgetType, setAddingGadgetType] = useState(false);
  const [editingGadgetType, setEditingGadgetType] =
    useState<GadgetTypeDTO | null>(null);

  const createGadgetTypeForm = useAppForm({
    defaultValues: {} as Omit<GadgetTypeDTO, 'id'>,
    onSubmit: async ({ value }) => {
      await createGadgetType(value);
      createGadgetTypeForm.reset();
      setAddingGadgetType(false);
    },
  });

  const editGadgetTypeForm = useAppForm({
    defaultValues: editingGadgetType as GadgetTypeDTO,
    onSubmit: async ({ value }) => {
      await editGadgetType(value);
      editGadgetTypeForm.reset();
      setEditingGadgetType(null);
    },
  });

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

      queryClient.invalidateQueries({ queryKey: customersQueryKey });
      queryClient.invalidateQueries({ queryKey: subscriptionsQueryKey });
    },
  });

  // const { mutate: deleteCustomers, status: deleteStatus } = useMutation({
  //   mutationFn: () => commands.deleteAllCustomers(),
  //   onSuccess: (data) => {
  //     if (data.status === 'error') {
  //       alert(
  //         `Errore durante l'eliminazione di tutti i clienti (riportare a Giulio): ${data.error}`,
  //       );
  //       return;
  //     }
  //     alert('Tutti i clienti sono stati eliminati!');

  //     queryClient.invalidateQueries(customersQueryOptions);
  //   },
  // });

  return (
    <>
      <div className="flex flex-col gap-4">
        <h1>Impostazioni</h1>
        <h2>Comandi tecnici</h2>
        <div className="flex  gap-4">
          <Button onClick={greet}>Test server</Button>

          <Button
            disabled={importDbfStatus === 'pending'}
            onClick={() => importDbf()}
          >
            Importa PAL.DBF
          </Button>

          {/* <Button
            type="primary"
            disabled={deleteStatus === 'pending'}
            danger
            onClick={() =>
              confirm({
                title:
                  'Sei VERAMENTE sicuro di voler eliminare tutti i clienti?',
                content:
                  "Questa azione eliminera tutti i clienti dal database dell'applicazione, ma non eliminerà file DBF o altro. Può servire solo per test di import iniziali.",
                onOk: () => deleteCustomers(),
                okType: 'danger',
              })
            }
          >
            Elimina tutti i clienti
          </Button> */}
        </div>
        <h2>Gestione tipi abbonamenti</h2>
        <div>
          <Button type="primary" onClick={() => setAddingSubType(true)}>
            Crea nuovo tipo
          </Button>
        </div>
        <ul className="flex flex-col gap-4">
          {subscriptionTypes?.map((type) => (
            <li key={type.id} className="flex items-center gap-2">
              <DotIcon size="40px" />
              <span>
                {type.title}
                {type.can_have_days ? (
                  <span className="text-gray-400"> (Con giorni)</span>
                ) : null}
              </span>
              <Button size="small" onClick={() => setEditingSubType(type)}>
                <EditOutlined />
                Modifica
              </Button>
              <Button
                size="small"
                danger
                onClick={() =>
                  confirm({
                    title:
                      'Sei VERAMENTE sicuro di voler eliminare questo tipo di abbonamento?',
                    content:
                      'Questa azione eliminerà tutti gli abbonamenti di questo tipo.',
                    okType: 'danger',
                    onOk: () => deleteSubscriptionType(type.id),
                  })
                }
              >
                <DeleteOutlined />
                Elimina
              </Button>
            </li>
          ))}
        </ul>
        <h2>Gestione tipi di gadget</h2>
        <div>
          <Button type="primary" onClick={() => setAddingGadgetType(true)}>
            Crea nuovo tipo
          </Button>
        </div>
        <ul className="flex flex-col gap-4">
          {gadgetTypes?.map((type) => (
            <li key={type.id} className="flex items-center gap-2">
              <DotIcon size="40px" />
              <span>{type.name}</span>
              <Button size="small" onClick={() => setEditingGadgetType(type)}>
                <EditOutlined />
                Modifica
              </Button>
              <Button
                size="small"
                danger
                onClick={() =>
                  confirm({
                    title:
                      'Sei VERAMENTE sicuro di voler eliminare questo tipo di gadget?',
                    content:
                      'Questa azione eliminerà tutti i gadget di questo tipo.',
                    okType: 'danger',
                    onOk: () => deleteGadgetType(type.id),
                  })
                }
              >
                <DeleteOutlined />
                Elimina
              </Button>
            </li>
          ))}
        </ul>
      </div>
      <Modal
        title="Aggiunta nuovo tipo di abbonamento"
        open={addingSubType}
        footer={false}
        onCancel={() => setAddingSubType(false)}
      >
        <createSubTypeForm.AppForm>
          <div className="flex flex-col gap-4">
            <createSubTypeForm.AppField
              name="title"
              validators={{
                onSubmit: ({ value }) =>
                  !value ? 'Il titolo è richiesto' : undefined,
              }}
            >
              {(field) => (
                <field.TextField placeholder="Titolo del tipo di abbonamento" />
              )}
            </createSubTypeForm.AppField>
            <createSubTypeForm.AppField name="can_have_days">
              {(field) => <field.SwitchField label="Può avere giorni" />}
            </createSubTypeForm.AppField>
            <createSubTypeForm.SubmitButton label={'Crea'} />
          </div>
        </createSubTypeForm.AppForm>
      </Modal>
      <Modal
        title="Modifica tipo di abbonamento"
        open={editingSubType !== null}
        footer={false}
        onCancel={() => setEditingSubType(null)}
      >
        <editSubTypeForm.AppForm>
          <div className="flex flex-col gap-4">
            <editSubTypeForm.AppField
              name="title"
              validators={{
                onSubmit: ({ value }) =>
                  !value ? 'Il titolo è richiesto' : undefined,
              }}
            >
              {(field) => (
                <field.TextField placeholder="Titolo del tipo di abbonamento" />
              )}
            </editSubTypeForm.AppField>
            <editSubTypeForm.AppField name="can_have_days">
              {(field) => <field.SwitchField label="Può avere giorni" />}
            </editSubTypeForm.AppField>
            <editSubTypeForm.SubmitButton label={'Modifica'} />
          </div>
        </editSubTypeForm.AppForm>
      </Modal>
      <Modal
        title="Aggiunta nuovo tipo di gadget"
        open={addingGadgetType}
        footer={false}
        onCancel={() => setAddingGadgetType(false)}
      >
        <createGadgetTypeForm.AppForm>
          <div className="flex flex-col gap-4">
            <createGadgetTypeForm.AppField
              name="name"
              validators={{
                onSubmit: ({ value }) =>
                  !value ? 'Il nome è richiesto' : undefined,
              }}
            >
              {(field) => <field.TextField placeholder="Nome del gadget" />}
            </createGadgetTypeForm.AppField>
            <createGadgetTypeForm.SubmitButton label={'Crea'} submitOnEnter />
          </div>
        </createGadgetTypeForm.AppForm>
      </Modal>
      <Modal
        title="Modifica tipo di gadget"
        open={editingGadgetType !== null}
        footer={false}
        onCancel={() => setEditingGadgetType(null)}
      >
        <editGadgetTypeForm.AppForm>
          <div className="flex flex-col gap-4">
            <editGadgetTypeForm.AppField
              name="name"
              validators={{
                onSubmit: ({ value }) =>
                  !value ? 'Il nome è richiesto' : undefined,
              }}
            >
              {(field) => <field.TextField placeholder="Nome del gadget" />}
            </editGadgetTypeForm.AppField>
            <editGadgetTypeForm.SubmitButton label={'Modifica'} submitOnEnter />
          </div>
        </editGadgetTypeForm.AppForm>
      </Modal>
    </>
  );
}
