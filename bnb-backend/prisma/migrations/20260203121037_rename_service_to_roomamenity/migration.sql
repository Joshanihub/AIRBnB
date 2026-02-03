/*
  Warnings:

  - You are about to drop the `Service` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "RoomService" DROP CONSTRAINT "RoomService_service_id_fkey";

-- DropTable
DROP TABLE "Service";

-- CreateTable
CREATE TABLE "RoomAmenity" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "RoomAmenity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RoomAmenity_name_key" ON "RoomAmenity"("name");

-- AddForeignKey
ALTER TABLE "RoomService" ADD CONSTRAINT "RoomService_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "RoomAmenity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
