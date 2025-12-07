import { MixIcon } from '@radix-ui/react-icons';

export const BASE_URL = 'http://localhost:3000';

export type DataTableConfig = typeof dataTableConfig;

export const dataTableConfig = {
  comparisonOperators: [
    { label: 'Contient', value: 'ilike' as const },
    { label: 'Ne contient pas', value: 'notIlike' as const },
    { label: 'Est', value: 'eq' as const },
    { label: "N'est pas", value: 'notEq' as const },
    { label: 'Commence par', value: 'startsWith' as const },
    { label: 'Se termine par', value: 'endsWith' as const },
    { label: 'Est vide', value: 'isNull' as const },
    { label: "N'est pas vide", value: 'isNotNull' as const },
  ],
  selectableOperators: [
    { label: 'Est', value: 'eq' as const },
    { label: "N'est pas", value: 'notEq' as const },
    { label: 'Est vide', value: 'isNull' as const },
    { label: "N'est pas vide", value: 'isNotNull' as const },
  ],
  logicalOperators: [
    {
      label: 'And',
      value: 'and' as const,
      description: 'All conditions must be met',
    },
    {
      label: 'Or',
      value: 'or' as const,
      description: 'At least one condition must be met',
    },
  ],
  featureFlags: [
    {
      label: 'Advanced filter',
      value: 'advancedFilter' as const,
      icon: MixIcon,
      tooltipTitle: 'Toggle advanced filter',
      tooltipDescription: 'A notion like query builder to filter rows.',
    },
  ],
};

export interface modelWithId {
  id: number;
}

export const userColumns: { name: string; type: string; label: string }[] = [
  { name: 'id', type: 'number', label: 'Matricule' },
  { name: 'prenom', type: 'string', label: 'Prénom' },
  { name: 'nom', type: 'string', label: 'Nom' },
  { name: 'email', type: 'string', label: 'Email' },
  { name: 'adresse', type: 'string', label: 'Adresse' },
  {
    name: 'residence_administrative',
    type: 'string',
    label: 'Résidence administrative',
  },
  { name: 'mobile', type: 'string', label: 'Mobile' },
  { name: 'password', type: 'string', label: 'Mot de passe' },
  { name: 'isAdmin', type: 'boolean', label: 'Est administrateur' },
  { name: 'created_at', type: 'date', label: 'Créé le' },
  { name: 'updated_at', type: 'date', label: 'Mis à jour le' },
  { name: 'desactivated_at', type: 'date', label: 'Désactivé le' },
];

export const reclamationColumns: {
  name: string;
  type: string;
  label: string;
}[] = [
  { name: 'id', type: 'number', label: 'ID' },
  { name: 'date_reclamation', type: 'date', label: 'Date de réclamation' },
  { name: 'id_user', type: 'number', label: 'ID utilisateur' },
  {
    name: 'msisdn_client',
    type: 'string',
    label: 'Numéro de téléphone du client',
  },
  { name: 'numero_serie', type: 'string', label: 'Numéro de série' },
  { name: 'resultat_recharge', type: 'string', label: 'Résultat de recharge' },
];

export const carterechargeColumns: {
  name: string;
  type: string;
  label: string;
}[] = [
  { name: 'id', type: 'number', label: 'ID' },
  { name: 'code_recharge', type: 'string', label: 'Code de recharge' },
  { name: 'numero_serie', type: 'string', label: 'Numéro de série' },
  { name: 'destinationMSISDN', type: 'number', label: 'Destination MSISDN' },
  { name: 'usage_date', type: 'date', label: 'Date de recharge' },
  { name: 'voucher_status', type: 'string', label: 'Statut du voucher' },
  { name: 'montant', type: 'number', label: 'Montant' },
];
