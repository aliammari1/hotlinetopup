'use server';

import prisma from '@/lib/prisma';
import { Carterecharge, Prisma, ResultatRechargeEnum } from '@prisma/client';
import Excel from 'exceljs';
import { Readable } from 'stream';
import { format, parse as parseCsv } from 'fast-csv';
import { promises as fs, createWriteStream } from 'fs';
import { parse as parseDate } from 'date-fns';

export async function getCarteDeRechargeById(
  id: number,
): Promise<Carterecharge | null> {
  try {
    const carteDeRecharge = await prisma.carterecharge.findUnique({
      where: {
        id,
      },
    });
    return carteDeRecharge;
  } catch (e) {
    console.error(e);
  }
  return null;
}

export async function updateReclamationResultat(
  ids: number[],
  resultat: ResultatRechargeEnum,
): Promise<{ error?: string }> {
  try {
    if (ids.length > 0) {
      await prisma.reclamation.updateMany({
        where: {
          id: {
            in: ids,
          },
        },
        data: {
          resultat_recharge: resultat,
        },
      });
    }
  } catch (e) {
    console.error(e);
    return { error: `${e}` };
  }
  return {};
}

const carteDeRecharge = [
  { label: 'SERIAL_NUMBER', column: 'numero_serie' },
  { label: 'SUBSCRIBERID', column: 'destinationMSISDN' },
  { label: 'USAGE_DATE', column: 'usage_date' },
  { label: 'VOUCHER_STATUS', column: 'voucher_status' },
  { label: 'MONTANT', column: 'montant' },
  { label: 'PIN_NUMBER', column: 'code_recharge' },
];

export async function importExcelToDatabase<TData>(
  formData: FormData,
  opts: {
    excludeColumns?: (keyof TData | 'select' | 'actions')[];
  },
): Promise<void> {
  if (!formData) return;
  const { excludeColumns = [] } = opts;
  const file = formData.get('spreadsheet') as File;
  const fileName = file.name.toLowerCase();

  let headers: string[] = [];

  if (fileName.endsWith('.xlsx')) {
    // Handle Excel file
    const workbook = new Excel.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());

    const worksheet = workbook.worksheets[0];
    headers = ((worksheet.getRow(1)?.values as Excel.CellValue[]) || []).map(
      (value: Excel.CellValue) =>
        carteDeRecharge.find((carteValue) => carteValue.label === value)
          ?.column,
    ) as string[];

    const filteredHeaders = headers.filter(
      (header) =>
        !excludeColumns.includes(header as keyof TData | 'select' | 'actions'),
    );

    worksheet.eachRow(async (row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header row

      const rowData: any = {};
      filteredHeaders.forEach((header, index) => {
        rowData[header] = row.getCell(index + 1).value;
      });
      // data.push(rowData);
      await prisma.carterecharge.createMany({
        data: rowData.map((item: any) => ({
          code_recharge: item?.code_recharge ?? '',
          numero_serie: String(item?.numero_serie ?? ''),
          destinationMSISDN: parseInt(item?.destinationMSISDN ?? 0),
          usage_date: item?.usage_date
            ? parseDate(item.usage_date, 'dd/MM/yyyy HH:mm:ss', new Date())
            : new Date(),
          voucher_status: item?.voucher_status ?? '',
          montant: parseFloat(item?.montant ?? 0),
        })) as any[],
        skipDuplicates: true,
      });
    });
  } else if (fileName.endsWith('.csv')) {
    // Handle CSV file
    const arrayBuffer = await file.arrayBuffer();
    const renamedHeaders = carteDeRecharge.map(
      (carteValue) => carteValue.column,
    );
    const readableStream = Readable.from(Buffer.from(arrayBuffer));
    let rows: any[] = [];
    let batchPromises: Promise<any>[] = [];

    return new Promise<void>((resolve, reject) => {
      readableStream
        .pipe(
          parseCsv({
            delimiter: '|',
            headers: renamedHeaders,
            renameHeaders: true,
          }),
        )
        .on('data', (row) => {
          rows.push({
            code_recharge: row?.code_recharge ?? '',
            numero_serie: String(row?.numero_serie ?? ''),
            destinationMSISDN: parseInt(row?.destinationMSISDN ?? 0),
            usage_date: row?.usage_date
              ? parseDate(row.usage_date, 'dd/MM/yyyy HH:mm:ss', new Date())
              : new Date(),
            voucher_status: row?.voucher_status ?? '',
            montant: parseFloat(row?.montant ?? 0),
          });

          // Insert in batches of 1000 rows
          if (rows.length >= 1000) {
            const batch = [...rows];
            rows = [];
            batchPromises.push(
              prisma.carterecharge
                .createMany({ data: batch, skipDuplicates: true })
                .catch((error) => {
                  console.error('Error during batch insert:', error);
                  reject(error);
                }),
            );
          }
        })
        .on('end', async () => {
          try {
            // Insert any remaining rows
            if (rows.length > 0) {
              batchPromises.push(
                prisma.carterecharge.createMany({
                  data: rows,
                  skipDuplicates: true,
                }),
              );
            }
            await Promise.all(batchPromises);
            resolve();
          } catch (error) {
            console.error('Error during final batch insert:', error);
            reject(error);
          }
        })
        .on('error', (error) => {
          console.error('Error reading from stream:', error);
          reject(error);
        });
    });
  } else {
    throw new Error('Unsupported file type');
  }
}
