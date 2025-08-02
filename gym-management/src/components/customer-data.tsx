import { DatePicker, Descriptions, Modal, Switch } from 'antd';
import dayjs from 'dayjs';
import { CalendarDaysIcon } from 'lucide-react';
import type { CustomerDTO } from '@/bindings';

export function CustomerData({ customer }: { customer: CustomerDTO }) {
  return (
    <>
      <div>
        <div>
          <h1>{`${customer.first_name} ${customer.last_name}`}</h1>
          {customer.nickname && <em>({customer.nickname})</em>}
          {/* Add your customer data components here */}
        </div>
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
                  `${customer.address}, ${customer.postal_code} - ${customer.city}` ||
                  'N/A',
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
          <div className="flex justify-between items-center w-96">
            <div className="flex gap-2 items-center">
              <Switch
                checked={customer.medical_certificate_valid_until !== null}
              />
              <span>Certificato Medico</span>
            </div>
            <div className="flex gap-2 items-center">
              <CalendarDaysIcon className="text-gray-400" />
              <span className="text-black text-opacity-70">
                {customer.medical_certificate_valid_until ? (
                  <DatePicker
                    value={dayjs(customer.medical_certificate_valid_until)}
                    allowClear={false}
                  />
                ) : (
                  'Nessun certificato'
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
      <Modal title="Scadenza Certificato Medico">
        <p>Test</p>
      </Modal>
    </>
  );
}
