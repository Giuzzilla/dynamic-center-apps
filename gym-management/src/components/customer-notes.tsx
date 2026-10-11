import { DeleteOutlined } from '@ant-design/icons';
import { Button, Card, Empty, Modal, Pagination, Popover, Spin } from 'antd';
import dayjs from 'dayjs';
import { CalendarDaysIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CustomerDTO } from '@/bindings';
import { useAppForm } from '@/hooks/app-form';
import {
  useCreateNote,
  useDeleteNote,
  useEditNote,
  useNotes,
} from '@/queries/customers';

const { confirm } = Modal;

const NOTES_PAGE_SIZE = 5;

export function CustomerNotes({ customer }: { customer: CustomerDTO }) {
  const [editingNote, setEditingNote] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  const { data: notes, isPending } = useNotes(customer.id);

  const { mutateAsync: createNote } = useCreateNote(customer.id);
  const { mutateAsync: editNote } = useEditNote(customer.id);
  const { mutateAsync: deleteNote } = useDeleteNote(customer.id);

  const totalNotes = notes?.length ?? 0;
  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(totalNotes / NOTES_PAGE_SIZE)),
  );
  const pageNotes = useMemo(
    () =>
      notes?.slice(
        (currentPage - 1) * NOTES_PAGE_SIZE,
        currentPage * NOTES_PAGE_SIZE,
      ) ?? [],
    [currentPage, notes],
  );

  const editingNoteData = useMemo(
    () => notes?.find((note) => note.id === editingNote),
    [editingNote, notes],
  );

  const addForm = useAppForm({
    defaultValues: {
      note: '',
    } satisfies { note: string },
    onSubmit: async ({ value }) => {
      await createNote(value);
      addForm.reset();
    },
  });

  const editForm = useAppForm({
    defaultValues: {
      note: editingNoteData?.note || '',
    } satisfies { note: string },

    onSubmit: async ({ value: { note } }) => {
      if (!editingNoteData) return;
      await editNote({
        note,
        noteId: editingNoteData.id,
      });
    },
  });

  return (
    <>
      <div className="flex-col gap-2">
        <h2>Note</h2>
        <Spin spinning={isPending}>
          {totalNotes === 0 && <Empty description="Nessuna nota" />}
          <div className="divide-y">
            {pageNotes.map((item) => (
              <div key={item.id} className="py-3">
                <Card hoverable style={{ width: '100%' }}>
                  <div className="flex justify-between items-center">
                    <Popover
                      trigger="click"
                      onOpenChange={(open) => {
                        if (open) {
                          setEditingNote(item.id);
                          editForm.reset({ note: item.note });
                        }
                      }}
                      afterOpenChange={(open) => {
                        if (!open && editingNote === item.id) {
                          setEditingNote(null);
                        }
                      }}
                      className="grow"
                      content={
                        <editForm.AppForm>
                          <div className="flex flex-col gap-2 min-w-96">
                            <editForm.AppField
                              name="note"
                              validators={{
                                onSubmit: ({ value }) =>
                                  !value ? 'La nota è richiesta' : undefined,
                              }}
                              children={(field) => (
                                <field.TextField
                                  placeholder="Inserisci la Nota"
                                  multiline
                                />
                              )}
                            />
                            <editForm.SubmitButton
                              label={'Conferma modifica'}
                            />
                          </div>
                        </editForm.AppForm>
                      }
                    >
                      <div className="flex flex-col gap-4">
                        {item.created_at && (
                          <div className="flex gap-4 items-center">
                            <CalendarDaysIcon className="text-gray-400" />
                            <span className="text-black/70 text-base">
                              {item.created_at
                                ? dayjs
                                    .utc(item.created_at)
                                    .local()
                                    .format('DD/MM/YYYY HH:mm')
                                : 'Nessuna data'}
                            </span>
                          </div>
                        )}

                        <div className="text-base">{item.note}</div>
                      </div>
                    </Popover>
                    <Button
                      onClick={() =>
                        confirm({
                          title:
                            'Sei veramente sicuro di voler eliminare questa nota?',
                          onOk: () => deleteNote(item.id),
                        })
                      }
                    >
                      <DeleteOutlined />
                    </Button>
                  </div>
                </Card>
              </div>
            ))}
          </div>
          <div className="flex justify-end mt-6">
            <Pagination
              current={currentPage}
              pageSize={NOTES_PAGE_SIZE}
              total={totalNotes}
              onChange={setPage}
              hideOnSinglePage
            />
          </div>
        </Spin>
        <addForm.AppForm>
          <div className="max-w-4xl mb-4">
            <addForm.AppField
              name="note"
              validators={{
                onSubmit: ({ value }) =>
                  !value ? 'La nota è richiesta' : undefined,
              }}
              children={(field) => (
                <field.TextField
                  placeholder="Scrivi qui una nuova nota…"
                  multiline
                />
              )}
            />
          </div>
          <addForm.SubmitButton label={'Aggiungi Nota'} />
        </addForm.AppForm>
      </div>

      {/* <Modal
        title={'Modifica nota'}
        open={!!editingNote}
        onCancel={() => {
          setEditingNote(null);
          editForm.reset();
        }}
        footer={null}
      >
        <editForm.AppForm>
          <div className="max-w-4xl mb-4">
            <editForm.AppField
              name="note"
              validators={{
                onSubmit: ({ value }) =>
                  !value ? 'La nota è richiesta' : undefined,
              }}
              children={(field) => (
                <field.TextField
                  label="Nota"
                  placeholder="Inserisci la Nota"
                  multiline
                />
              )}
            />
          </div>
          <editForm.SubmitButton label={'Modifica Nota'} />
        </editForm.AppForm>
      </Modal> */}
    </>
  );
}
