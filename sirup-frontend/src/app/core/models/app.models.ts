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
  isPDN?: boolean;
  isUMK?: boolean;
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
  notificationschedule?: NotificationSchedule[];
}

export interface DashboardStats {
  totalPackets: number;
  totalKeywords: number;
  totalToday: number;
  lastRun: string | null;
  byType: { jenisPengadaan: string; _count: { jenisPengadaan: number } }[];
  recentPackets: SirupPacket[];
}

export interface KeywordFilter {
  id: number;
  keyword: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
}


export interface EmailSubscriber {
  id: number;
  email: string;
  isActive: boolean;
}
