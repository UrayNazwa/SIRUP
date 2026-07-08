import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmailService } from '../../core/services/email.service';
import { EmailSubscriber } from '../../core/models/app.models';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-email-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, InputTextModule, ToastModule],
  providers: [MessageService],
  templateUrl: './email-list.html',
})
export class EmailListComponent implements OnInit {
  private emailService = inject(EmailService);
  private messageService = inject(MessageService);

  subscribers = signal<EmailSubscriber[]>([]);
  newEmail = signal('');
  loading = signal(false);

  ngOnInit() { this.loadData(); }

  loadData() {
    this.loading.set(true);
    this.emailService.getAll().subscribe({
      next: (data) => { this.subscribers.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  addEmail() {
    if (!this.newEmail()) return;
    this.emailService.add(this.newEmail()).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Sukses', detail: 'Email ditambahkan' });
        this.newEmail.set('');
        this.loadData();
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Gagal', detail: 'Email tidak valid / duplikat' })
    });
  }

  deleteEmail(id: number) {
    this.emailService.remove(id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Sukses', detail: 'Email dihapus' });
        this.loadData();
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal menghapus' })
    });
  }
}
