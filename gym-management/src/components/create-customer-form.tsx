import dayjs from 'dayjs';
import type { CreateCustomerDTO, CustomerDTO } from '@/bindings';
import { useAppForm } from '@/hooks/app-form';
import { useStore } from '@/hooks/use-store';
import { useCreateCustomer } from '@/queries/customers';

export function CreateCustomerForm({
  onComplete,
}: {
  onComplete: ({ customer }: { customer: CustomerDTO }) => void;
}) {
  const { mutateAsync } = useCreateCustomer();

  const { showHidden } = useStore();

  const form = useAppForm({
    defaultValues: {
      registered_on: dayjs().format('YYYY-MM-DD'),
      hidden: false,
    } as CreateCustomerDTO,
    onSubmit: async ({ value }) => {
      const customer = await mutateAsync(value);
      return onComplete({ customer });
    },
  });

  return (
    <form.AppForm>
      <div className="grid grid-cols-2 gap-4 max-w-4xl mb-4">
        <form.AppField
          name="first_name"
          validators={{
            onSubmit: ({ value }) =>
              !value || value.length < 2 ? 'Il nome è richiesto' : undefined,
          }}
        >
          {(field) => (
            <field.TextField label="Nome" placeholder="Inserisci il Nome" />
          )}
        </form.AppField>
        <form.AppField
          name="last_name"
          validators={{
            onSubmit: ({ value }) =>
              !value || value.length < 2 ? 'Il cognome è richiesto' : undefined,
          }}
        >
          {(field) => (
            <field.TextField
              label="Cognome"
              placeholder="Inserisci il Cognome"
            />
          )}
        </form.AppField>
        <form.AppField name="nickname">
          {(field) => (
            <field.TextField
              label="Soprannome"
              placeholder="Inserisci il Soprannome"
            />
          )}
        </form.AppField>
        <form.AppField
          name="registered_on"
          validators={{
            onSubmit: ({ value }) =>
              !value ? 'La data di registrazione è richiesta' : undefined,
          }}
        >
          {(field) => (
            <field.DatePickerField
              label="Data di Registrazione"
              placeholder="Inserisci la Data di Registrazione"
            />
          )}
        </form.AppField>
        <form.AppField name="email">
          {(field) => (
            <field.TextField label="Email" placeholder="Inserisci l'email" />
          )}
        </form.AppField>
        <form.AppField name="phone_number">
          {(field) => (
            <field.TextField
              label="Cellulare"
              placeholder="Inserisci il numero di cellulare"
            />
          )}
        </form.AppField>
        <form.AppField
          name="birth_date"
          validators={{
            onSubmit: ({ value }) =>
              !value ? 'La data di nascita è richiesta' : undefined,
          }}
        >
          {(field) => (
            <field.DatePickerField
              label="Data di Nascita"
              placeholder="Inserisci la Data di Nascita"
            />
          )}
        </form.AppField>
        <form.AppField
          name="fiscal_code"
          validators={{
            onSubmit: ({ value }) =>
              !value || value.length !== 16
                ? 'Il codice fiscale è richiesto e deve essere di 16 caratteri'
                : undefined,
          }}
        >
          {(field) => (
            <field.TextField
              label="Codice Fiscale"
              placeholder="Inserisci il Codice Fiscale"
            />
          )}
        </form.AppField>
        <form.AppField
          name="address"
          validators={{
            onSubmit: ({ value }) =>
              !value || value.length < 3
                ? "L'indirizzo è richiesto"
                : undefined,
          }}
        >
          {(field) => (
            <field.TextField
              label="Indirizzo"
              placeholder="Inserisci l'Indirizzo"
            />
          )}
        </form.AppField>
        <div className="flex gap-4">
          <div className="w-1/3 flex-shrink">
            <form.AppField
              name="postal_code"
              validators={{
                onSubmit: ({ value }) =>
                  !value || value.length < 5
                    ? 'Il codice postale è richiesto'
                    : undefined,
              }}
            >
              {(field) => (
                <field.TextField
                  label="Codice Postale"
                  placeholder="Inserisci il Codice Postale"
                />
              )}
            </form.AppField>
          </div>
          <div className="flex-grow">
            <form.AppField
              name="city"
              validators={{
                onSubmit: ({ value }) =>
                  !value || value.length < 2
                    ? 'Il comune è richiesto'
                    : undefined,
              }}
            >
              {(field) => (
                <field.TextField
                  label="Comune"
                  placeholder="Inserisci il Comune"
                />
              )}
            </form.AppField>
          </div>
        </div>
        {showHidden ? (
          <form.AppField name="hidden">
            {(field) => <field.SwitchField label="N?" />}
          </form.AppField>
        ) : null}
      </div>
      <form.SubmitButton label="Crea Cliente" submitOnEnter />
    </form.AppForm>
  );
}
