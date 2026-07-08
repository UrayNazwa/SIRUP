import { Pipe, PipeTransform } from '@angular/core';

export type TagSeverity = 'success' | 'warn' | 'danger' | 'info' | 'secondary' | 'contrast' | null | undefined;

@Pipe({
  name: 'severity',
  standalone: true
})
export class StatusSeverityPipe implements PipeTransform {

  private readonly map: Record<string, TagSeverity> = {
    aktif: 'success',
    selesai: 'success',
    published: 'success',
    baik: 'success',
    terbuka: 'success',
    pemasukan: 'success',
    tetap: 'success',
    wni: 'success',
    diproses: 'warn',
    'rusak ringan': 'warn',
    pengaduan: 'warn',
    pindah: 'warn',
    'rusak berat': 'danger',
    ditolak: 'danger',
    pengeluaran: 'danger',
    meninggal: 'danger',
    'non-aktif': 'danger',
    baru: 'info',
    diajukan: 'info',
    surat: 'info',
    draft: 'secondary',
    internal: 'secondary'
  };

  transform(value: string | boolean | undefined | null): TagSeverity {
    if (value === true) return 'success';
    if (value === false) return 'danger';
    if (!value) return 'secondary';

    const key = String(value).toLowerCase();
    return this.map[key] || 'info';
  }
}
