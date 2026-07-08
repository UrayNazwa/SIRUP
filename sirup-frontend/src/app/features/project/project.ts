import { Component, inject, OnInit, OnDestroy, signal, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectService } from '../../core/services/project.service';
import { SirupPacket } from '../../core/models/app.models';
import { Table, TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

@Component({
  selector: 'app-project',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, TagModule, TooltipModule, ToastModule, InputTextModule, ConfirmDialogModule, IconFieldModule, InputIconModule],
  providers: [MessageService, ConfirmationService],
  templateUrl: './project.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Project implements OnInit, OnDestroy {
  private projectService = inject(ProjectService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  @ViewChild('dt') table!: Table;

  projects = signal<SirupPacket[]>([]);
  loading = signal(false);
  isSyncing = signal(false);
  isSending = signal(false);

  ngOnInit() {
    this.fetchProjects();
    this.setupSearch();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupSearch() {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(value => {
      if (this.table) {
        this.table.filterGlobal(value, 'contains');
      }
    });
  }

  onSearch(value: string) {
    this.searchSubject.next(value);
  }

  fetchProjects() {
    this.loading.set(true);
    this.projectService.getProjects().subscribe({
      next: (data) => {
        this.projects.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.messageService.add({severity:'error', summary:'Gagal', detail:'Gagal memuat data'});
      }
    });
  }

  runScraperManual() {
    this.isSyncing.set(true);
    this.projectService.runScraper().subscribe({
      next: (res) => {
        this.isSyncing.set(false);
        this.messageService.add({severity:'success', summary:'Selesai', detail: `Berhasil mengambil ${res.newItems} data baru.`});
        this.fetchProjects();
      },
      error: () => {
        this.isSyncing.set(false);
        this.messageService.add({severity:'error', summary:'Gagal', detail:'Terjadi kesalahan sinkronisasi.'});
      }
    });
  }

  confirmSendNotification(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Kirim laporan hari ini ke Telegram sekarang?',
      header: 'Konfirmasi',
      icon: 'pi pi-info-circle',
      acceptButtonStyleClass: 'p-button-help p-button-text',
      rejectButtonStyleClass: 'p-button-text p-button-plain',
      accept: () => this.sendNotificationManual()
    });
  }

   confirmSendEmail(event: Event) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Apakah Anda yakin ingin mengirim laporan ke semua email terdaftar?',
      header: 'Konfirmasi Kirim Email',
      icon: 'pi pi-envelope',
      acceptButtonStyleClass: 'p-button-help p-button-text',
      rejectButtonStyleClass: 'p-button-text p-button-plain',
      accept: () => this.sendEmailManual()
    });
  }

  private sendNotificationManual() {
    this.isSending.set(true);
    this.projectService.sendNotification().subscribe({
      next: (res) => {
        this.isSending.set(false);
        this.messageService.add({severity:'success', summary:'Terkirim', detail: res.message});
      },
      error: () => {
        this.isSending.set(false);
        this.messageService.add({severity:'error', summary:'Gagal', detail:'Gagal mengirim notifikasi.'});
      }
    });
  }

  private sendEmailManual() {
    this.isSending.set(true);
    this.projectService.sendEmail().subscribe({
      next: (res:any ) => {
        this.isSending.set(false);
        this.messageService.add({severity: 'success', summary: 'Berhasil', detail: 'Laporan email berhasil dikirim!' });
      },
      error: () => {
        this.isSending.set(false);
        this.messageService.add({severity: 'error', summary: 'Gagal', detail: 'Gagal mengirim laporan email.' 
        });
      }
    });
  }

}
