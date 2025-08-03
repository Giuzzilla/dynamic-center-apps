import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Modal, Table } from 'antd';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import type {
  CreateSubscriptionDTO,
  CustomerWithSubscriptionsDTO,
  EditSubscriptionDTO,
} from '@/bindings';
import { useAppForm } from '@/hooks/app-form';
import {
  useCreateSubscription,
  useDeleteSubscription,
  useEditSubscription,
} from '@/queries/customers';

const { confirm } = Modal;

export function CustomerSubscriptions({
  customer,
  subscriptions,
}: CustomerWithSubscriptionsDTO) {
  const [addingSubscription, setAddingSubscription] = useState(false);

  const [editingSubscription, setEditingSubscription] = useState<number | null>(
    null,
  );
  const editingSubscriptionData = useMemo(
    () => subscriptions.find((sub) => sub.id === editingSubscription),
    [editingSubscription, subscriptions],
  );

  const { mutateAsync: createSubscription } = useCreateSubscription();
  const { mutateAsync: editSubscription } = useEditSubscription(customer.id);
  const { mutateAsync: deleteSubscription } = useDeleteSubscription(
    customer.id,
  );

  const addForm = useAppForm({
    defaultValues: {
      start: dayjs().format('YYYY-MM-DD'),
      end: null,
      price: null,
      paid: null,
      customer_id: customer.id,
      subscription_type_id: 1,
    } as CreateSubscriptionDTO,
    onSubmit: async ({ value }) => {
      await createSubscription(value);
      setAddingSubscription(false);
      addForm.reset();
    },
  });

  const editForm = useAppForm({
    defaultValues: {
      id: editingSubscriptionData?.id,
      start: editingSubscriptionData?.start,
      end: editingSubscriptionData?.end,
      price: editingSubscriptionData?.price,
      paid: editingSubscriptionData?.paid,
    } as EditSubscriptionDTO,
    onSubmit: async ({ value }) => {
      await editSubscription(value);
      setEditingSubscription(null);
      editForm.reset();
    },
  });

  return (
    <>
      <div className="flex flex-col gap-4">
        <h2>Abbonamenti</h2>
        <Table
          pagination={false}
          columns={[
            {
              title: 'Periodo',
              render: (_, record) => {
                const text = (() => {
                  if (!record.start) {
                    return `Scadenza: ${dayjs(record.end).format('DD/MM/YYYY')}`;
                  }
                  return `${dayjs(record.start).format('DD/MM/YYYY')} - ${dayjs(record.end).format('DD/MM/YYYY')}`;
                })();
                return <span className="text-gray-500">{text}</span>;
              },
              key: 'period',
            },
            { title: 'Tipo', dataIndex: 'title', key: 'title' },
            { title: 'Prezzo', dataIndex: 'price', key: 'price' },
            { title: 'Pagato', dataIndex: 'paid', key: 'paid' },
            {
              title: '',
              key: 'actions',
              render: (_, record) => {
                return (
                  <div className="flex gap-2">
                    <Button onClick={() => setEditingSubscription(record.id)}>
                      <EditOutlined />
                    </Button>
                    <Button
                      onClick={() =>
                        confirm({
                          title:
                            'Sei veramente sicuro di voler eliminare questo abbonamento?',
                          onOk: () => deleteSubscription(record.id),
                        })
                      }
                    >
                      <DeleteOutlined />
                    </Button>
                  </div>
                );
              },
            },
          ]}
          dataSource={subscriptions}
        />
        <div>
          <Button
            type="primary"
            onClick={() => {
              setAddingSubscription(true);
            }}
          >
            Aggiungi Abbonamento
          </Button>
        </div>
      </div>
      <Modal
        title={'Aggiungi abbonamento'}
        open={!!addingSubscription}
        onCancel={() => {
          setAddingSubscription(false);
          addForm.reset();
        }}
        footer={null}
      >
        <addForm.AppForm>
          <div className="grid grid-cols-2 gap-4 max-w-4xl mb-4">
            <div className="col-span-2">
              <addForm.AppField
                name="subscription_type_id"
                children={(field) => (
                  <field.SelectField
                    label="Tipo Abbonamento"
                    options={[
                      { value: 1, label: 'Palestra' },
                      { value: 2, label: 'Pilates' },
                    ]}
                    defaultValue={1}
                    placeholder="Seleziona il tipo di abbonamento.."
                  />
                )}
              />
            </div>
            <addForm.AppField
              name="start"
              children={(field) => (
                <field.DatePickerField
                  label="Data di Inizio Abbonamento"
                  placeholder="Inserisci la Data di Inizio dell'Abbonamento"
                />
              )}
            />
            <addForm.AppField
              name="end"
              validators={{
                onSubmit: ({ value }) =>
                  !value ? 'La data di fine è richiesta' : undefined,
              }}
              children={(field) => (
                <field.DatePickerField
                  label="Data di Fine Abbonamento"
                  placeholder="Inserisci la Data di Fine dell'Abbonamento"
                />
              )}
            />
            <addForm.AppField
              name="price"
              validators={{
                onSubmit: ({ value }) =>
                  value && value < 0 ? 'Inserisci un prezzo valido' : undefined,
              }}
              children={(field) => (
                <field.NumericField
                  label="Prezzo"
                  placeholder="Inserisci il Prezzo"
                  min={0}
                  step={100}
                />
              )}
            />
            <addForm.AppField
              name="paid"
              validators={{
                onSubmit: ({ value }) =>
                  value && value < 0
                    ? 'Inserisci un importo valido'
                    : undefined,
              }}
              children={(field) => (
                <field.NumericField
                  label="Pagato"
                  placeholder="Inserisci quanto è stato pagato"
                  min={0}
                  step={100}
                />
              )}
            />
          </div>
          <addForm.SubmitButton label={'Aggiungi Abbonamento'} />
        </addForm.AppForm>
      </Modal>
      <Modal
        title={'Modifica abbonamento'}
        open={!!editingSubscription}
        onCancel={() => {
          setEditingSubscription(null);
          editForm.reset();
        }}
        footer={null}
      >
        <editForm.AppForm>
          <div className="grid grid-cols-2 gap-4 max-w-4xl mb-4">
            <editForm.AppField
              name="start"
              children={(field) => (
                <field.DatePickerField
                  label="Data di Inizio Abbonamento"
                  placeholder="Inserisci la Data di Inizio dell'Abbonamento"
                />
              )}
            />
            <editForm.AppField
              name="end"
              validators={{
                onSubmit: ({ value }) =>
                  !value ? 'La data di fine è richiesta' : undefined,
              }}
              children={(field) => (
                <field.DatePickerField
                  label="Data di Fine Abbonamento"
                  placeholder="Inserisci la Data di Fine dell'Abbonamento"
                />
              )}
            />
            <editForm.AppField
              name="price"
              validators={{
                onSubmit: ({ value }) =>
                  value && value < 0 ? 'Inserisci un prezzo valido' : undefined,
              }}
              children={(field) => (
                <field.NumericField
                  label="Prezzo"
                  placeholder="Inserisci il Prezzo"
                  min={0}
                  step={100}
                />
              )}
            />
            <editForm.AppField
              name="paid"
              validators={{
                onSubmit: ({ value }) =>
                  value && value < 0
                    ? 'Inserisci un importo valido'
                    : undefined,
              }}
              children={(field) => (
                <field.NumericField
                  label="Pagato"
                  placeholder="Inserisci quanto è stato pagato"
                  min={0}
                  step={100}
                />
              )}
            />
          </div>
          <editForm.SubmitButton label={'Modifica Abbonamento'} />
        </editForm.AppForm>
      </Modal>
    </>
  );
}
