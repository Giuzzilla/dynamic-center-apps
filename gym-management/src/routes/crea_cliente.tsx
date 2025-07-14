import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useAppForm } from '@/hooks/app-form';
import { useCreateCustomer } from '@/queries/clienti';

export const Route = createFileRoute('/crea_cliente')({
  component: RouteComponent,
});

function RouteComponent() {
  const { mutate } = useCreateCustomer();
  const router = useRouter();

  const form = useAppForm({
    defaultValues: {
      first_name: '',
      last_name: '',
      fiscal_code: '',
    },
    onSubmit: ({ value }) => {
      mutate(value);

      router.navigate({
        to: '/clienti',
      });
    },
  });

  return (
    <form.AppForm>
      <form.AppField
        name="first_name"
        children={(field) => <field.TextField label="Nome" />}
      />
      <form.AppField
        name="last_name"
        children={(field) => <field.TextField label="Cognome" />}
      />
      <form.AppField
        name="fiscal_code"
        children={(field) => <field.TextField label="Codice Fiscale" />}
      />
      <form.SubmitButton label="Crea Cliente" />
    </form.AppForm>
  );
}
