import { BaseDirectory, exists, mkdir, writeFile } from '@tauri-apps/plugin-fs';
import type { TableColumnType } from 'antd';
import { App as AntdApp } from 'antd';
// @ts-ignore
import xlsx from 'better-xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import objectPath from 'object-path';
import logo from '@/assets/logo.png';

export const useExport = <RecordType extends object>({
  columns,
  dataFiltered,
  fileName,
  pdfTheme,
}: {
  columns: TableColumnType<RecordType>[];
  dataFiltered: readonly RecordType[];
  fileName: string;
  pdfTheme?: 'striped' | 'grid' | 'plain';
}) => {
  const { message } = AntdApp.useApp();

  const onExcelPrint = async () => {
    const file = new xlsx.File();
    const sheet = file.addSheet('Sheet1');
    const headerRow = sheet.addRow();
    columns.forEach(({ title, key, render }) => {
      if (render && !key?.toString().endsWith('_export')) return;
      const cell = headerRow.addCell();
      cell.value = title;
    });
    dataFiltered.forEach((record) => {
      const row = sheet.addRow();
      columns.forEach(({ dataIndex, render, key }) => {
        if (render && !key?.toString().endsWith('_export')) return;
        const cell = row.addCell();
        if (render) {
          cell.value = render(
            objectPath.get(record, dataIndex as objectPath.Path),
            record,
            1,
          );
          return;
        }
        cell.value = objectPath.get(record, dataIndex as objectPath.Path);
      });
    });

    if (
      !(await exists('dati', {
        baseDir: BaseDirectory.AppData,
      }))
    ) {
      await mkdir('dati', {
        baseDir: BaseDirectory.AppData,
        recursive: true,
      });
    }

    file.saveAs('blob').then(async (blob: Blob) => {
      await writeFile(
        `dati/${fileName}.xlsx`,
        new Uint8Array(await blob.arrayBuffer()),
        {
          baseDir: BaseDirectory.AppData,
        },
      );
      message.success('File Excel esportato con successo');
    });
  };

  const onPdfPrint = async () => {
    const doc = new jsPDF();

    const logoImage = new Image();
    logoImage.src = logo;

    doc.addImage(logoImage, 'png', 15, 10, 26, 10);

    autoTable(doc, {
      headStyles: { fontStyle: 'normal' },
      startY: 30,
      head: [
        columns
          .filter(
            ({ render, key }) =>
              !(render && !key?.toString().endsWith('_export')),
          )
          .map((c) => (c.title as string) || ''),
      ],
      body: dataFiltered.map((record) =>
        columns
          .filter(
            ({ render, key }) =>
              !(render && !key?.toString().endsWith('_export')),
          )
          .map(({ render, dataIndex, key }) => {
            if (render && !key?.toString().endsWith('_export')) return;
            if (render) {
              return render(
                objectPath.get(record, dataIndex as objectPath.Path),
                record,
                1,
              );
            }
            return objectPath.get(record, dataIndex as objectPath.Path);
          }),
      ),
      theme: pdfTheme,
    });

    const blobPDF = new Blob([doc.output('arraybuffer')], {
      type: 'application/pdf',
    });

    if (
      !(await exists('dati', {
        baseDir: BaseDirectory.AppData,
      }))
    ) {
      await mkdir('dati', {
        baseDir: BaseDirectory.AppData,
        recursive: true,
      });
    }

    await writeFile(
      `dati/${fileName}.pdf`,
      new Uint8Array(await blobPDF.arrayBuffer()),
      {
        baseDir: BaseDirectory.AppData,
      },
    );

    message.success('File PDF esportato con successo');
  };

  return {
    onExcelPrint,
    onPdfPrint,
  };
};

export default useExport;
