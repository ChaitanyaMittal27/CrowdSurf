-- CreateTable
CREATE TABLE "guess_locations" (
    "id" UUID NOT NULL,
    "ticket_id" UUID NOT NULL,
    "photo_id" UUID NOT NULL,
    "coord_x" REAL NOT NULL,
    "coord_y" REAL NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "guess_locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "average_guess_locations" (
    "photo_id" UUID NOT NULL,
    "coord_avg_x" REAL NOT NULL,
    "coord_avg_y" REAL NOT NULL,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "average_guess_locations_pkey" PRIMARY KEY ("photo_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "guess_locations_ticket_id_photo_id_key" ON "guess_locations"("ticket_id", "photo_id");

-- AddForeignKey
ALTER TABLE "guess_locations" ADD CONSTRAINT "guess_locations_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "guess_locations" ADD CONSTRAINT "guess_locations_photo_id_fkey" FOREIGN KEY ("photo_id") REFERENCES "photos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "average_guess_locations" ADD CONSTRAINT "average_guess_locations_photo_id_fkey" FOREIGN KEY ("photo_id") REFERENCES "photos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
