import {
  type AnyFieldApi,
  createFormHook,
  createFormHookContexts,
} from '@tanstack/react-form';
import { Button, DatePicker, Input, Select, Switch } from 'antd';
import dayjs from 'dayjs';
import { useCallback, useEffect } from 'react';

function FieldInfo({ field }: { field: AnyFieldApi }) {
  return (
    <>
      {field.state.meta.isTouched && !field.state.meta.isValid ? (
        <em className="text-red-600 text-base">
          {field.state.meta.errors.join(', ')}
        </em>
      ) : null}
      {field.state.meta.isValidating ? 'Validating...' : null}
    </>
  );
}

export const { fieldContext, useFieldContext, formContext, useFormContext } =
  createFormHookContexts();

const TextField = ({
  label,
  placeholder = 'Digita qui...',
  multiline = false,
}: {
  label?: string;
  placeholder?: string;
  multiline?: boolean;
}) => {
  const field = useFieldContext<string>();

  return (
    <div>
      {label ? (
        <label htmlFor={field.name} className="text-base">
          <div>{label}</div>
        </label>
      ) : null}
      {!multiline ? (
        <Input
          type="text"
          id={field.name}
          name={field.name}
          value={field.state.value}
          onChange={(e) => field.handleChange(e.target.value)}
          placeholder={placeholder}
          size="large"
        />
      ) : (
        <Input.TextArea
          id={field.name}
          name={field.name}
          value={field.state.value}
          onChange={(e) => field.handleChange(e.target.value)}
          placeholder={placeholder}
          autoSize={{ minRows: 2, maxRows: 5 }}
          size="large"
        />
      )}
      <FieldInfo field={field} />
    </div>
  );
};

const NumericField = ({
  label,
  min,
  max,
  step,
  placeholder = 'Digita qui...',
}: {
  label: string;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
}) => {
  const field = useFieldContext<number>();

  return (
    <div>
      <label htmlFor={field.name} className="text-base">
        <div>{label}</div>
      </label>
      <Input
        type="number"
        min={min}
        max={max}
        step={step}
        id={field.name}
        name={field.name}
        value={field.state.value}
        onChange={(e) => field.handleChange(Number(e.target.value))}
        placeholder={placeholder}
        size="large"
      />
      <FieldInfo field={field} />
    </div>
  );
};

const SelectField = <T extends string | number>({
  label,
  options,
  placeholder = 'Scegli una opzione...',
}: {
  label: string;
  options: { value: T; label: string }[];
  placeholder?: string;
}) => {
  const field = useFieldContext<T>();

  return (
    <div>
      <label htmlFor={field.name} className="text-base">
        <div>{label}</div>
      </label>
      <Select
        id={field.name}
        value={field.state.value}
        onChange={(value) => field.handleChange(value)}
        placeholder={placeholder}
        options={options}
        size="large"
      />
      <FieldInfo field={field} />
    </div>
  );
};

const SwitchField = ({ label }: { label: string }) => {
  const field = useFieldContext<boolean>();

  return (
    <div>
      <label htmlFor={field.name} className="text-base">
        <div>{label}</div>
      </label>
      <Switch
        id={field.name}
        value={field.state.value}
        onChange={(value) => field.handleChange(value)}
      />
      <FieldInfo field={field} />
    </div>
  );
};

const DatePickerField = ({
  label,
  placeholder,
  allowClear = false,
}: {
  label?: string;
  placeholder?: string;
  allowClear?: boolean;
}) => {
  const field = useFieldContext<string | null>();

  return (
    <div>
      <label htmlFor={field.name} className="text-base">
        <div>{label}</div>
      </label>
      <DatePicker
        id={field.name}
        name={field.name}
        value={field.state.value ? dayjs(field.state.value) : null}
        allowClear={allowClear}
        format={['DD/MM/YYYY', 'DDMMYYYY']}
        onChange={(date) =>
          field.handleChange(date ? date.format('YYYY-MM-DD') : null)
        }
        placeholder={placeholder}
        className="w-full"
        size="large"
      />
      <FieldInfo field={field} />
    </div>
  );
};

function SubmitButton({
  label,
  submitOnEnter = false,
}: {
  label: string;
  submitOnEnter?: boolean;
}) {
  const form = useFormContext();

  const hideOnKeydown = useCallback(
    async (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        await form.handleSubmit();
      }
    },
    [form],
  );

  useEffect(() => {
    if (submitOnEnter) {
      document.addEventListener('keydown', hideOnKeydown);
    }

    return () => {
      if (submitOnEnter) {
        document.removeEventListener('keydown', hideOnKeydown);
      }
    };
  }, [hideOnKeydown, submitOnEnter]);

  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(isSubmitting) => (
        <Button
          type="primary"
          size="large"
          disabled={isSubmitting}
          loading={isSubmitting}
          onClick={async () => await form.handleSubmit()}
        >
          {label}
        </Button>
      )}
    </form.Subscribe>
  );
}

export const { useAppForm, withForm } = createFormHook({
  fieldComponents: {
    TextField,
    NumericField,
    DatePickerField,
    SelectField,
    SwitchField,
  },
  formComponents: {
    SubmitButton,
  },
  fieldContext,
  formContext,
});
