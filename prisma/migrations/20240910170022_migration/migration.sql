-- DropIndex
DROP INDEX "Carterecharge_id_code_recharge_numero_serie_destinationMSIS_idx";

-- CreateIndex
CREATE INDEX "Carterecharge_id_numero_serie_montant_code_recharge_destina_idx" ON "Carterecharge"("id", "numero_serie", "montant", "code_recharge", "destinationMSISDN", "usage_date", "voucher_status");
