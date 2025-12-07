import { Prisma } from '@prisma/client';
import GenericAuthForm from '@/components/generic-auth-form';
import { getCols } from '@/lib/db';

export default async function Login() {
  const columns = getCols(Prisma.ModelName.User);
  const excludedColumns = columns
    .filter((col) => col.name !== 'id' && col.name !== 'password')
    .map((col) => col.name);
  const filteredColumns = columns.filter(
    (col: { name: string; type: string }) =>
      !excludedColumns.includes(col.name),
  );
  return (
    <GenericAuthForm
      columns={filteredColumns}
      excludedColumns={excludedColumns}
    />
  );
}
