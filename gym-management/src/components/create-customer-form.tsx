import dayjs from 'dayjs';
import type { CreateCustomerDTO, CustomerDTO } from '@/bindings';
import { useAppForm } from '@/hooks/app-form';
import { useCreateCustomer } from '@/queries/customers';

export function CreateCustomerForm({
  onComplete,
  onFail = () => {},
}: {
  onComplete: ({ customer }: { customer: CustomerDTO }) => void;
  onFail?: () => void;
}) {
  const { mutateAsync } = useCreateCustomer();

  const form = useAppForm({
    defaultValues: {
      first_name: '',
      last_name: '',
      registered_on: dayjs().format('YYYY-MM-DD'),
      address: '',
      postal_code: '',
      city: '',
      birth_date: '',
      fiscal_code: '',
    } as CreateCustomerDTO,
    onSubmit: async ({ value }) => {
      const response = await mutateAsync(value);
      if (response.status === 'error') {
        return onFail();
      }
      return onComplete({ customer: response.data });
    },
  });

  return (
    <form.AppForm>
      <div className="grid grid-cols-2 gap-4 max-w-4xl mb-4">
        <form.AppField
          name="first_name"
          validators={{
            onSubmit: ({ value }) =>
              !value || value.length < 3 ? 'Il nome è richiesto' : undefined,
          }}
          children={(field) => (
            <field.TextField label="Nome" placeholder="Inserisci il Nome" />
          )}
        />
        <form.AppField
          name="last_name"
          validators={{
            onSubmit: ({ value }) =>
              !value || value.length < 3 ? 'Il cognome è richiesto' : undefined,
          }}
          children={(field) => (
            <field.TextField
              label="Cognome"
              placeholder="Inserisci il Cognome"
            />
          )}
        />
        <form.AppField
          name="nickname"
          children={(field) => (
            <field.TextField
              label="Soprannome"
              placeholder="Inserisci il Soprannome"
            />
          )}
        />
        <form.AppField
          name="registered_on"
          validators={{
            onSubmit: ({ value }) =>
              !value ? 'La data di registrazione è richiesta' : undefined,
          }}
          children={(field) => (
            <field.DatePickerField
              label="Data di Registrazione"
              placeholder="Inserisci la Data di Registrazione"
            />
          )}
        />
        <form.AppField
          name="birth_date"
          validators={{
            onSubmit: ({ value }) =>
              !value ? 'La data di nascita è richiesta' : undefined,
          }}
          children={(field) => (
            <field.DatePickerField
              label="Data di Nascita"
              placeholder="Inserisci la Data di Nascita"
            />
          )}
        />
        <form.AppField
          name="fiscal_code"
          validators={{
            onSubmit: ({ value }) =>
              !value || value.length < 16
                ? 'Il codice fiscale è richiesto e deve essere di 16 caratteri'
                : undefined,
          }}
          children={(field) => (
            <field.TextField
              label="Codice Fiscale"
              placeholder="Inserisci il Codice Fiscale"
            />
          )}
        />
        <form.AppField
          name="address"
          validators={{
            onSubmit: ({ value }) =>
              !value || value.length < 5
                ? "L'indirizzo è richiesto"
                : undefined,
          }}
          children={(field) => (
            <field.TextField
              label="Indirizzo"
              placeholder="Inserisci l'Indirizzo"
            />
          )}
        />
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
              children={(field) => (
                <field.TextField
                  label="Codice Postale"
                  placeholder="Inserisci il Codice Postale"
                />
              )}
            />
          </div>
          <div className="flex-grow">
            <form.AppField
              name="city"
              validators={{
                onSubmit: ({ value }) =>
                  !value || value.length < 3
                    ? 'Il comune è richiesto'
                    : undefined,
              }}
              children={(field) => (
                <field.TextField
                  label="Comune"
                  placeholder="Inserisci il Comune"
                />
              )}
            />
          </div>
        </div>
      </div>
      <form.SubmitButton label="Crea Cliente" />
    </form.AppForm>
  );
}
