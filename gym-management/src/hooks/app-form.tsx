import { createFormHook } from '@tanstack/react-form'
import { createFormHookContexts } from '@tanstack/react-form'
import { Button, Input } from 'antd'

export const { fieldContext, useFieldContext, formContext, useFormContext } =
    createFormHookContexts()

const TextField = ({ label }: { label: string }) => {
    const field = useFieldContext<string>()

    return <>
        <label>
            <div>{label}</div>
            <Input
                type="text"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="Digita qui..." />
        </label>
    </>

}

function SubmitButton({ label }: { label: string }) {
    const form = useFormContext()
    return (
        <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => <Button type="primary" disabled={isSubmitting} onClick={() => {
                form.handleSubmit();
            }} >{label}</Button>}
        </form.Subscribe>
    )
}

export const { useAppForm, withForm } = createFormHook({
    fieldComponents: {
        TextField,
    },
    formComponents: {
        SubmitButton,
    },
    fieldContext,
    formContext,
})
