import { App as AntdApp } from 'antd';

export const useConfirmMissingFiscalCode = () => {
  const { modal } = AntdApp.useApp();

  return async (fiscalCode?: string | null) =>
    Boolean(fiscalCode?.trim()) ||
    (await modal.confirm({
      title: 'Salvare senza codice fiscale?',
      icon: null,
      content: 'Potrai aggiungerlo in seguito.',
      okText: 'Salva comunque',
      cancelText: 'Indietro',
    }));
};
