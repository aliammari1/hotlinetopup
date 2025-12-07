-- CreateIndex
CREATE INDEX "numero_serie_index" ON "Carterecharge"("numero_serie");

-- CreateIndex
CREATE INDEX "destinationMSISDN_index" ON "Carterecharge"("destinationMSISDN");

-- CreateIndex
CREATE INDEX "usage_date_index" ON "Carterecharge"("usage_date");

-- CreateIndex
CREATE INDEX "voucher_status_index" ON "Carterecharge"("voucher_status");
