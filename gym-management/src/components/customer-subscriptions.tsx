import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Descriptions, List, Modal, Switch, Table } from 'antd';
import dayjs from 'dayjs';
import { CalendarDaysIcon, Delete, DeleteIcon, EditIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CustomerWithSubscriptionsDTO } from '@/bindings';
import { useAppForm } from '@/hooks/app-form';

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

  const addForm = useAppForm({
    defaultValues: {
      start: dayjs().startOf('day'),
    },

    onSubmit: async ({ value }) => {
      const response = await mutateAsync(value);
      if (response.status === 'error') {
        return onFail();
      }
      return onComplete({ customer: response.data });
    },
  });

  const editForm = useAppForm({
    defaultValues: {
      start: editingSubscriptionData?.start,
      end: editingSubscriptionData?.end,
      price: editingSubscriptionData?.price,
      paid: editingSubscriptionData?.paid,
    },

    onSubmit: async ({ value }) => {
      const response = await mutateAsync(value);
      if (response.status === 'error') {
        return onFail();
      }
      return onComplete({ customer: response.data });
    },
  });

  return (
    <>
      <div className="flex-col gap-2">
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
                          onOk: () => {
                            // Handle delete subscription
                          },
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
        <Button
          type="primary"
          onClick={() => {
            setAddingSubscription(true);
          }}
        >
          Aggiungi Abbonamento
        </Button>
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
