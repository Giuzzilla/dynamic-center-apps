import { CloseOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Checkbox, Empty, Modal, Table, Tag } from 'antd';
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
import { useSubscriptionTypes } from '@/queries/subscription_types';

const { confirm } = Modal;

const DayOptions = [
  { label: 'L', value: '1' },
  { label: 'M', value: '2' },
  { label: 'M', value: '3' },
  { label: 'G', value: '4' },
  { label: 'V', value: '5' },
  { label: 'S', value: '6' },
];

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

  const { data: subscriptionTypes } = useSubscriptionTypes();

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
      subscription_type_id: subscriptionTypes?.[0]?.id || 1,
      offer_name: null,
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
      days: editingSubscriptionData?.days,
      offer_name: editingSubscriptionData?.offer_name,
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
          locale={{ emptyText: <Empty description="Nessun abbonamento" /> }}
          columns={[
            {
              title: 'Periodo',
              render: (_, record) => {
                const text = (() => {
                  if (!record.end && !record.start) {
                    return 'Nessuna scadenza';
                  }
                  if (!record.start) {
                    return `Scadenza: ${dayjs(record.end).format('DD/MM/YYYY')}`;
                  }
                  if (!record.end) {
                    return `Inizio: ${dayjs(record.start).format('DD/MM/YYYY')}`;
                  }
                  return `${dayjs(record.start).format('DD/MM/YYYY')} - ${dayjs(record.end).format('DD/MM/YYYY')}`;
                })();
                return (
                  <div className="flex flex-col gap-2">
                    <span className="text-gray-500">{text}</span>
                    {record.offer_name && (
                      <div>
                        <Tag
                          color="green"
                          style={{
                            fontSize: '16px',
                            paddingTop: '5px',
                            paddingBottom: '5px',
                          }}
                        >
                          Offerta{' '}
                          {record.offer_name === 'OG' ? 'Giugno' : 'Luglio'}
                        </Tag>
                      </div>
                    )}
                  </div>
                );
              },
              key: 'period',
            },
            {
              title: 'Tipo',
              dataIndex: 'title',
              key: 'sub',
              render: (_, { title, days, subscription_type_id }) => {
                const can_have_days = subscriptionTypes?.find(
                  (type) => type.id === subscription_type_id,
                );

                if (!can_have_days || !days) {
                  return title;
                }

                return (
                  <div className="flex flex-col gap-2">
                    <div>{title}</div>
                    <div className="text-gray-400">
                      {days
                        .split('')
                        .map(
                          (day) =>
                            ({
                              '1': 'Lu',
                              '2': 'Ma',
                              '3': 'Me',
                              '4': 'Gi',
                              '5': 'Ve',
                              '6': 'Sa',
                            })[day],
                        )
                        .join('-')}
                    </div>
                  </div>
                );
              },
            },
            { title: 'Pagato', dataIndex: 'paid', key: 'paid' },
            { title: 'Prezzo', dataIndex: 'price', key: 'price' },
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
        width="800px"
      >
        <addForm.AppForm>
          <div className="grid grid-cols-2 gap-4 max-w-4xl mb-4">
            <div className="col-span-2 flex gap-8">
              <div>
                <addForm.AppField name="subscription_type_id">
                  {(field) => (
                    <field.SelectField
                      label="Tipo Abbonamento"
                      options={(subscriptionTypes || []).map((subType) => ({
                        value: subType.id,
                        label: subType.title,
                      }))}
                      placeholder="Seleziona il tipo di abbonamento.."
                    />
                  )}
                </addForm.AppField>
              </div>
              <addForm.Subscribe
                selector={(state) => state.values.subscription_type_id}
              >
                {(subTypeId) => (
                  <div className="flex-grow">
                    {subscriptionTypes?.find((type) => type.id === subTypeId)
                      ?.can_have_days ? (
                      <addForm.AppField name="days">
                        {(field) => (
                          <div>
                            <label htmlFor={field.name}>
                              <div className="text-base">Giorni</div>
                            </label>
                            <Checkbox.Group
                              name={field.name}
                              options={DayOptions}
                              onChange={(value) => {
                                field.handleChange(value.join(''));
                              }}
                              value={
                                field.state.value
                                  ? field.state.value.split('')
                                  : undefined
                              }
                              className="w-full"
                            />
                          </div>
                        )}
                      </addForm.AppField>
                    ) : null}
                  </div>
                )}
              </addForm.Subscribe>
            </div>
            <addForm.AppField
              name="start"
              children={(field) => (
                <field.DatePickerField
                  label="Data di Inizio Abbonamento"
                  placeholder="Inserisci la Data di Inizio dell'Abbonamento"
                  allowClear
                />
              )}
            />
            <addForm.AppField
              name="end"
              children={(field) => (
                <field.DatePickerField
                  label="Data di Fine Abbonamento"
                  placeholder="Inserisci la Data di Fine dell'Abbonamento"
                  allowClear
                />
              )}
            />
            <addForm.Subscribe selector={(state) => state.values.start}>
              {(start) =>
                start && (
                  <div className="flex gap-2 items-center col-span-full">
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        addForm.setFieldValue(
                          'end',
                          dayjs(start).add(1, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      1M
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        addForm.setFieldValue(
                          'end',
                          dayjs(start).add(2, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      2M
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        addForm.setFieldValue(
                          'end',
                          dayjs(start).add(3, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      3M
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        addForm.setFieldValue(
                          'end',
                          dayjs(start).add(4, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      4M
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        addForm.setFieldValue(
                          'end',
                          dayjs(start).add(5, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      5M
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        addForm.setFieldValue(
                          'end',
                          dayjs(start).add(6, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      6M
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        addForm.setFieldValue(
                          'end',
                          dayjs(start).add(13, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      12M+1
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        // up until end of june
                        const current = dayjs(start);

                        const nextJune = current
                          .month(5) // June is month 5 (0-indexed)
                          .year(current.year() + (current.month() >= 5 ? 1 : 0))
                          .endOf('month');

                        addForm.setFieldValue(
                          'end',
                          nextJune.format('YYYY-MM-DD'),
                        );

                        addForm.setFieldValue('offer_name', 'OG');
                      }}
                      disabled={dayjs(start).month() === 5}
                    >
                      OG
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        // up until end of July
                        const current = dayjs(start);

                        const nextJuly = current
                          .month(6) // July is month 6 (0-indexed)
                          .year(current.year() + (current.month() >= 6 ? 1 : 0))
                          .endOf('month');

                        addForm.setFieldValue(
                          'end',
                          nextJuly.format('YYYY-MM-DD'),
                        );

                        addForm.setFieldValue('offer_name', 'OL');
                      }}
                      disabled={dayjs(start).month() === 6}
                    >
                      OL
                    </Button>
                  </div>
                )
              }
            </addForm.Subscribe>
            <addForm.Subscribe selector={(state) => state.values.offer_name}>
              {(offerName) =>
                offerName ? (
                  <div className="flex items-center col-span-full">
                    <Tag
                      color="green"
                      style={{
                        fontSize: '16px',
                        paddingTop: '5px',
                        paddingBottom: '5px',
                      }}
                    >
                      Offerta {offerName === 'OG' ? 'Giugno' : 'Luglio'}
                    </Tag>
                    <Button
                      type="dashed"
                      onClick={() => {
                        addForm.setFieldValue('offer_name', null);
                      }}
                    >
                      <CloseOutlined />
                    </Button>
                  </div>
                ) : null
              }
            </addForm.Subscribe>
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
          </div>
          <addForm.SubmitButton label={'Aggiungi Abbonamento'} submitOnEnter />
        </addForm.AppForm>
      </Modal>
      <Modal
        title={'Modifica abbonamento'}
        open={!!editingSubscription}
        onCancel={() => {
          setEditingSubscription(null);
          editForm.reset();
        }}
        width="800px"
        footer={null}
      >
        <editForm.AppForm>
          <div className="grid grid-cols-2 gap-4 max-w-4xl mb-4">
            {subscriptionTypes?.find(
              (type) =>
                type.id === editingSubscriptionData?.subscription_type_id,
            )?.can_have_days ? (
              <div className="col-span-2">
                <editForm.AppField name="days">
                  {(field) => (
                    <div>
                      <label htmlFor={field.name}>
                        <div>Giorni</div>
                      </label>
                      <Checkbox.Group
                        name={field.name}
                        options={DayOptions}
                        onChange={(value) => {
                          field.handleChange(value.join(''));
                        }}
                        value={
                          field.state.value
                            ? field.state.value.split('')
                            : undefined
                        }
                        className="w-full"
                      />
                    </div>
                  )}
                </editForm.AppField>
              </div>
            ) : null}
            <editForm.AppField name="start">
              {(field) => (
                <field.DatePickerField
                  label="Data di Inizio Abbonamento"
                  placeholder="Inserisci la Data di Inizio dell'Abbonamento"
                  allowClear
                />
              )}
            </editForm.AppField>

            <editForm.AppField name="end">
              {(field) => (
                <field.DatePickerField
                  label="Data di Fine Abbonamento"
                  placeholder="Inserisci la Data di Fine dell'Abbonamento"
                  allowClear
                />
              )}
            </editForm.AppField>
            <editForm.Subscribe selector={(state) => state.values.start}>
              {(start) =>
                start && (
                  <div className="flex gap-2 items-center col-span-full">
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        editForm.setFieldValue(
                          'end',
                          dayjs(start).add(1, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      1M
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        editForm.setFieldValue(
                          'end',
                          dayjs(start).add(2, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      2M
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        editForm.setFieldValue(
                          'end',
                          dayjs(start).add(3, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      3M
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        editForm.setFieldValue(
                          'end',
                          dayjs(start).add(4, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      4M
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        editForm.setFieldValue(
                          'end',
                          dayjs(start).add(5, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      5M
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        editForm.setFieldValue(
                          'end',
                          dayjs(start).add(6, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      6M
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        editForm.setFieldValue(
                          'end',
                          dayjs(start).add(13, 'month').format('YYYY-MM-DD'),
                        );
                      }}
                    >
                      12M+1
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        // up until end of june
                        const current = dayjs(start);

                        const nextJune = current
                          .month(5) // June is month 5 (0-indexed)
                          .year(current.year() + (current.month() >= 5 ? 1 : 0))
                          .endOf('month');

                        editForm.setFieldValue(
                          'end',
                          nextJune.format('YYYY-MM-DD'),
                        );
                        editForm.setFieldValue('offer_name', 'OG');
                      }}
                      disabled={dayjs(start).month() === 5}
                    >
                      OG
                    </Button>
                    <Button
                      type="dashed"
                      size="small"
                      onClick={() => {
                        // up until end of July
                        const current = dayjs(start);

                        const nextJuly = current
                          .month(6) // July is month 6 (0-indexed)
                          .year(current.year() + (current.month() >= 6 ? 1 : 0))
                          .endOf('month');

                        editForm.setFieldValue(
                          'end',
                          nextJuly.format('YYYY-MM-DD'),
                        );
                        editForm.setFieldValue('offer_name', 'OL');
                      }}
                      disabled={dayjs(start).month() === 6}
                    >
                      OL
                    </Button>
                  </div>
                )
              }
            </editForm.Subscribe>
            <editForm.Subscribe selector={(state) => state.values.offer_name}>
              {(offerName) =>
                offerName ? (
                  <div className="flex items-center col-span-full">
                    <Tag
                      color="green"
                      style={{
                        fontSize: '16px',
                        paddingTop: '5px',
                        paddingBottom: '5px',
                      }}
                    >
                      Offerta {offerName === 'OG' ? 'Giugno' : 'Luglio'}
                    </Tag>
                    <Button
                      type="dashed"
                      onClick={() => {
                        editForm.setFieldValue('offer_name', null);
                      }}
                    >
                      <CloseOutlined />
                    </Button>
                  </div>
                ) : null
              }
            </editForm.Subscribe>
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
          </div>
          <editForm.SubmitButton label={'Modifica Abbonamento'} submitOnEnter />
        </editForm.AppForm>
      </Modal>
    </>
  );
}
