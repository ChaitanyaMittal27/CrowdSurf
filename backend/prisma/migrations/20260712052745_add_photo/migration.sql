-- CreateTable
CREATE TABLE "photos" (
    "id" UUID NOT NULL,
    "url" VARCHAR(255) NOT NULL,
    "coord_agg_x" REAL NOT NULL DEFAULT 0.5,
    "coord_agg_y" REAL NOT NULL DEFAULT 0.5,
    "event_id" UUID NOT NULL,
    "ticket_num" INTEGER,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "photos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "photos_url_key" ON "photos"("url");
