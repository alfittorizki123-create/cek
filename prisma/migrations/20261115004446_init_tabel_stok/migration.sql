-- CreateTable
CREATE TABLE "bahan" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "satuan" TEXT NOT NULL DEFAULT 'kg',
    "batas_simpan_hari" INTEGER NOT NULL DEFAULT 3,
    "batas_stok_minim" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bahan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mutasi_stok" (
    "id" SERIAL NOT NULL,
    "bahan_id" INTEGER NOT NULL,
    "jenis" TEXT NOT NULL,
    "jumlah" DOUBLE PRECISION NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "catatan" TEXT,

    CONSTRAINT "mutasi_stok_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "bahan_nama_key" ON "bahan"("nama");

-- CreateIndex
CREATE INDEX "mutasi_stok_bahan_id_tanggal_idx" ON "mutasi_stok"("bahan_id", "tanggal");

-- AddForeignKey
ALTER TABLE "mutasi_stok" ADD CONSTRAINT "mutasi_stok_bahan_id_fkey" FOREIGN KEY ("bahan_id") REFERENCES "bahan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
