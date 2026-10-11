import {
  DeleteOutlined,
  EditOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { useRouter } from '@tanstack/react-router';
import { open } from '@tauri-apps/plugin-dialog';
import {
  Button,
  DatePicker,
  Descriptions,
  Image,
  Input,
  Modal,
  Select,
  Switch,
} from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import type { CustomerDTO } from '@/bindings';
import {
  useCustomerImage,
  useDeleteCustomer,
  useEditCustomerGymProgramNumber,
  useEditCustomerImage,
  useEditCustomerMedicalCertificate,
  useEditCustomerRulesAndPrivacy as useEditCustomerRulesAndPrivacyAccepted,
  useRemoveCustomerImage,
} from '@/queries/customers';
import {
  useAssignGadget,
  useCustomerGadgets,
  useGadgetTypes,
} from '@/queries/gadgets';
import { getExpiryStatus } from '@/utils/expiry';
import { EditCustomerForm } from './edit-customer-form';

const { confirm } = Modal;

export function CustomerData({ customer }: { customer: CustomerDTO }) {
  const { data: image } = useCustomerImage(customer);
  const { mutateAsync: uploadNewImage } = useEditCustomerImage(customer);
  const { mutateAsync: removeCustomerImage } = useRemoveCustomerImage(customer);
  const { mutateAsync: editCustomerMedicalCertificate } =
    useEditCustomerMedicalCertificate(customer.id);
  const { mutateAsync: editCustomerGymProgramNumber } =
    useEditCustomerGymProgramNumber(customer.id);
  const { mutateAsync: editCustomerRulesAndPrivacyAccepted } =
    useEditCustomerRulesAndPrivacyAccepted(customer.id);
  const { mutateAsync: deleteCustomer } = useDeleteCustomer(customer.id);

  const router = useRouter();

  const [editingData, setEditingData] = useState<boolean>(false);
  const [addingMedicalCertificate, setAddingMedicalCertificate] =
    useState<boolean>(false);
  const [addingGymProgramNumber, setAddingGymProgramNumber] =
    useState<boolean>(false);
  const [typedGymProgramNumber, setTypedGymProgramNumber] = useState<string>(
    customer.gym_program_number || '',
  );

  const { data: gadgets } = useCustomerGadgets(customer.id);
  const { data: gadgetTypes } = useGadgetTypes();
  const { mutateAsync: assignGadget } = useAssignGadget(customer.id);

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 ">
          <div>
            <Image
              src={image}
              className="max-w-72 object-contain"
              fallback="data:image/png;base64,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"
            />
          </div>
          <div className="flex gap-2">
            <Button
              type="dashed"
              onClick={async () => {
                const filePath = await open({
                  multiple: false,
                  directory: false,
                  filters: [
                    {
                      name: 'Immagini (.png, .jpg, .jpeg)',
                      extensions: ['png', 'jpg', 'jpeg'],
                    },
                  ],
                });

                if (!filePath) {
                  return;
                }

                confirm({
                  title: "Sei sicuro di voler cambiare l'immagine?",
                  onOk: async () => {
                    await uploadNewImage(filePath);
                  },
                });
              }}
            >
              <UploadOutlined /> Carica nuova foto
            </Button>
            {image ? (
              <Button
                size="small"
                type="dashed"
                danger
                onClick={async () => {
                  confirm({
                    title: "Sei sicuro di voler eliminare l'immagine?",
                    onOk: async () => {
                      await removeCustomerImage();
                    },
                  });
                }}
              >
                <DeleteOutlined /> Cancella foto
              </Button>
            ) : null}
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <h1>{`${customer.first_name} ${customer.last_name}`}</h1>{' '}
          <Button onClick={() => setEditingData(true)}>
            <EditOutlined />
          </Button>
          <Button
            onClick={() =>
              confirm({
                title:
                  'Sei sicuro di voler eliminare questo cliente DEFINITIVAMENTE?',
                onOk: () => {
                  confirm({
                    title: 'Davvero???',
                    onOk: () => {
                      confirm({
                        title:
                          'Ultima chance! STAI CANCELLANDO UN UTENTE PER SEMPRE',
                        onOk: async () => {
                          await deleteCustomer();
                          await router.navigate({
                            to: '/clienti',
                          });
                        },
                      });
                    },
                  });
                },
              })
            }
            danger
            type="dashed"
          >
            <DeleteOutlined />
          </Button>
        </div>
        {customer.nickname && <em>({customer.nickname})</em>}
        <div>
          <h2>Dettagli Cliente</h2>
          <Descriptions
            column={1}
            items={[
              { label: 'Codice Fiscale', children: customer.fiscal_code },
              { label: 'Email', children: customer.email || 'N/A' },
              { label: 'Telefono', children: customer.phone_number || 'N/A' },
              {
                label: 'Indirizzo',
                children:
                  customer.address || customer.postal_code || customer.city
                    ? `${customer.address}, ${customer.postal_code} - ${customer.city}`
                    : 'N/A',
              },
              {
                label: 'Cliente dal',
                children: dayjs(customer.registered_on).format('DD/MM/YYYY'),
              },
              {
                label: 'Data di Nascita',
                children: dayjs(customer.birth_date).format('DD/MM/YYYY'),
              },
            ]}
          />
        </div>
        <div>
          <h2>Documenti</h2>
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center w-96">
              <div className="flex gap-2 items-center">
                <Button
                  type="text"
                  onClick={() => {
                    if (customer.medical_certificate_valid_until) {
                      return confirm({
                        title:
                          'Sei sicuro di voler rimuovere il certificato medico?',
                        onOk: () =>
                          editCustomerMedicalCertificate({
                            medical_certificate_valid_until: null,
                          }),
                      });
                    }
                    setAddingMedicalCertificate(true);
                  }}
                >
                  <Switch
                    checked={customer.medical_certificate_valid_until !== null}
                  />
                </Button>
                <span>Certificato Medico</span>
              </div>
              <span className="text-black/70">
                {customer.medical_certificate_valid_until ? (
                  <DatePicker
                    value={dayjs(customer.medical_certificate_valid_until)}
                    allowClear={false}
                    size="large"
                    format={['DD/MM/YYYY', 'DDMMYYYY']}
                    onChange={async (value) => {
                      if (!value) return;
                      await editCustomerMedicalCertificate({
                        medical_certificate_valid_until:
                          value.format('YYYY-MM-DD'),
                      });
                    }}
                    className={
                      {
                        expired:
                          'text-red-500 border-red-500 hover:border-red-300',
                        expiring:
                          'text-orange-500 border-orange-500 hover:border-orange-300',
                        none: '',
                      }[
                        getExpiryStatus(
                          customer.medical_certificate_valid_until,
                        ) ?? 'none'
                      ]
                    }
                  />
                ) : (
                  'Nessun certificato'
                )}
              </span>
            </div>
            <div className="flex justify-between items-center w-96">
              <div className="flex gap-2 items-center">
                <Button
                  type="text"
                  onClick={() => {
                    if (customer.gym_program_number) {
                      return confirm({
                        title:
                          'Sei sicuro di voler rimuovere il numero scheda?',
                        onOk: async () => {
                          await editCustomerGymProgramNumber({
                            gym_program_number: null,
                          });
                          setTypedGymProgramNumber('');
                        },
                      });
                    }
                    setAddingGymProgramNumber(true);
                  }}
                >
                  <Switch checked={customer.gym_program_number !== null} />
                </Button>
                <span>Numero Scheda</span>
              </div>
              <span className="text-black/70">
                {customer.gym_program_number ? (
                  <Input
                    defaultValue={customer.gym_program_number}
                    className="max-w-36"
                    allowClear={false}
                    onBlur={async (e) => {
                      await editCustomerGymProgramNumber({
                        gym_program_number: e.target.value || null,
                      });
                    }}
                  />
                ) : (
                  'Nessuna scheda'
                )}
              </span>
            </div>
            <div className="flex gap-2 items-center">
              <Button
                type="text"
                onClick={async () => {
                  await editCustomerRulesAndPrivacyAccepted({
                    rules_and_privacy_accepted:
                      !customer.rules_and_privacy_accepted,
                  });
                }}
              >
                <Switch checked={customer.rules_and_privacy_accepted} />
              </Button>
              <span>Regolamento & Privacy</span>
            </div>
          </div>
        </div>
        {gadgetTypes && gadgets ? (
          <div>
            <h2>Gadget</h2>
            <Select
              mode="multiple"
              className="min-w-32"
              options={gadgetTypes.map((gadget) => ({
                label: gadget.name,
                value: gadget.id,
              }))}
              size="large"
              value={gadgets.map((g) => g.id)}
              onChange={async (values) => {
                const selectedGadgets = gadgetTypes.filter((g) =>
                  values.includes(g.id),
                );
                const currentGadgets = gadgets.map((g) => g.id);
                const toAdd = selectedGadgets.filter(
                  (g) => !currentGadgets.includes(g.id),
                );
                const toRemove = gadgets.filter((g) => !values.includes(g.id));

                for (const gadget of toAdd) {
                  await assignGadget({ gadget, assign: true });
                }

                for (const gadget of toRemove) {
                  await assignGadget({ gadget, assign: false });
                }
              }}
            />
          </div>
        ) : null}
      </div>
      <Modal
        title="Scadenza Certificato Medico"
        open={addingMedicalCertificate}
        footer={false}
        onCancel={() => setAddingMedicalCertificate(false)}
      >
        <DatePicker
          value={
            customer.medical_certificate_valid_until
              ? dayjs(customer.medical_certificate_valid_until)
              : null
          }
          className="w-full"
          allowClear={false}
          format={['DD/MM/YYYY', 'DDMMYYYY']}
          onChange={async (value) => {
            if (!value) return;
            await editCustomerMedicalCertificate({
              medical_certificate_valid_until: value.format('YYYY-MM-DD'),
            });
            setAddingMedicalCertificate(false);
          }}
        />
      </Modal>
      <Modal
        title="Numero scheda"
        open={addingGymProgramNumber}
        footer={false}
        onCancel={() => setAddingGymProgramNumber(false)}
      >
        <div className="flex flex-col gap-2">
          <div>
            <Input
              className="w-full"
              allowClear={false}
              value={typedGymProgramNumber}
              onChange={async (e) => {
                setTypedGymProgramNumber(e.target.value);
              }}
            />
          </div>
          <div>
            <Button
              type="primary"
              onClick={async () => {
                await editCustomerGymProgramNumber({
                  gym_program_number: typedGymProgramNumber || null,
                });
                setAddingGymProgramNumber(false);
              }}
            >
              Salva numero scheda
            </Button>
          </div>
        </div>
      </Modal>
      <Modal
        title="Modifica Dati Cliente"
        open={editingData}
        footer={false}
        onCancel={() => setEditingData(false)}
        width={1000}
      >
        <EditCustomerForm
          customer={customer}
          onComplete={() => setEditingData(false)}
        />
      </Modal>
    </>
  );
}
