import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfigService } from '../../core/services/config.service';
import { ScraperConfig } from '../../core/models/app.models';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { InputNumberModule } from 'primeng/inputnumber'; // <-- Tambahkan ini
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-pengaturan',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    ToggleButtonModule,
    InputNumberModule, // <-- Tambahkan ini ke imports
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './pengaturan.html',
})
export class Pengaturan implements OnInit {
  private configService = inject(ConfigService);
  private messageService = inject(MessageService);

  config: ScraperConfig = {
    telegramToken: '',
    telegramChatId: '',
    tahunAnggaran: 2025,
    isActive: true,
    minPagu: 0,
    maxPagu: 0,
    notificationschedule: []
  };

  newScheduleTime = signal('');
  loading = signal(false);

  ngOnInit() { this.loadConfig(); }

  loadConfig() {
    this.configService.getConfig().subscribe(data => { if (data) this.config = { ...this.config, ...data }; });
  }

  saveConfig() {
    this.loading.set(true);
    this.configService.updateConfig(this.config).subscribe({
      next: () => { this.loading.set(false); this.messageService.add({severity:'success', summary:'Sukses', detail:'Pengaturan disimpan'}); },
      error: () => { this.loading.set(false); this.messageService.add({severity:'error', summary:'Gagal', detail:'Gagal menyimpan'}); }
    });
  }

  addSchedule() {
    if (!this.newScheduleTime()) return;
    this.configService.addSchedule(this.newScheduleTime()).subscribe({
      next: () => { this.newScheduleTime.set(''); this.loadConfig(); this.messageService.add({severity:'success', summary:'Ditambahkan', detail:'Jadwal berhasil ditambah'}); },
      error: () => this.messageService.add({severity:'error', summary:'Gagal', detail:'Gagal menambah jadwal'})
    });
  }

  deleteSchedule(id: number) {
    this.configService.removeSchedule(id).subscribe(() => { this.loadConfig(); this.messageService.add({severity:'success', summary:'Dihapus', detail:'Jadwal dihapus'}); });
  }
}
