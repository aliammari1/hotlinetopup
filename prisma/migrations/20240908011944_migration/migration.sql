-- CreateEnum
CREATE TYPE "ResultatRechargeEnum" AS ENUM ('Traite', 'NonTraite');

-- CreateTable
CREATE TABLE "User" (
    "id" INTEGER NOT NULL,
    "prenom" VARCHAR(255),
    "nom" VARCHAR(255),
    "email" TEXT NOT NULL,
    "adresse" VARCHAR(255),
    "residence_administrative" VARCHAR(255),
    "mobile" VARCHAR(255),
    "password" VARCHAR(255) NOT NULL,
    "isAdmin" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "desactivated_at" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reclamation" (
    "id" SERIAL NOT NULL,
    "date_reclamation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_user" INTEGER NOT NULL,
    "msisdn_client" TEXT NOT NULL,
    "numero_serie" TEXT NOT NULL,
    "resultat_recharge" "ResultatRechargeEnum" NOT NULL DEFAULT 'NonTraite',

    CONSTRAINT "Reclamation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Carterecharge" (
    "id" SERIAL NOT NULL,
    "code_recharge" VARCHAR(255) NOT NULL,
    "numero_serie" TEXT NOT NULL,
    "destinationMSISDN" INTEGER NOT NULL,
    "usage_date" TIMESTAMP(3) NOT NULL,
    "voucher_status" VARCHAR(255) NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "Carterecharge_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "prenom_index" ON "User"("prenom");

-- CreateIndex
CREATE INDEX "nom_index" ON "User"("nom");

-- CreateIndex
CREATE INDEX "email_index" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Carterecharge_numero_serie_key" ON "Carterecharge"("numero_serie");

-- CreateIndex
CREATE INDEX "Carterecharge_id_code_recharge_numero_serie_destinationMSIS_idx" ON "Carterecharge"("id", "code_recharge", "numero_serie", "destinationMSISDN", "usage_date", "voucher_status", "montant");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reclamation" ADD CONSTRAINT "Reclamation_numero_serie_fkey" FOREIGN KEY ("numero_serie") REFERENCES "Carterecharge"("numero_serie") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reclamation" ADD CONSTRAINT "Reclamation_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
