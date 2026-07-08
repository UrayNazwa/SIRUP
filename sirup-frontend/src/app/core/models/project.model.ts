export interface SirupPacket {
  id: string;
  namaPaket: string;
  pagu: string;
  kldi?: string;
  metode?: string;
  lokasi?: string;
  sumberDana?: string;
  jenisPengadaan?: string;
  pemilihan?: string;
  satuanKerja?: string;
  createdAt: string;
}

export interface NotificationSchedule {
  id: number;
  time: string;
}

export interface ScraperConfig {
  telegramToken: string;
  telegramChatId: string;
  tahunAnggaran: number;
  isActive: boolean;
  minPagu: number;
  maxPagu: number;
  notificationSchedules: NotificationSchedule[];
}
