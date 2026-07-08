import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FilterService } from '../../core/services/filter.service';
import { KeywordFilter } from '../../core/models/app.models';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-filter-keyword',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, InputTextModule, ToastModule],
  providers: [MessageService],
  templateUrl: './filter-keyword.html',
})
export class FilterKeywordComponent implements OnInit {
  private filterService = inject(FilterService);
  private messageService = inject(MessageService);
  keywords = signal<KeywordFilter[]>([]);
  newKeyword = signal('');
  loading = signal(false);

  ngOnInit() { this.loadKeywords(); }

  loadKeywords() {
    this.loading.set(true);
    this.filterService.getAll().subscribe({
      next: (data) => { this.keywords.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  addKeyword() {
    if (!this.newKeyword()) return;
    this.filterService.add(this.newKeyword()).subscribe({
      next: () => { this.messageService.add({ severity: 'success', summary: 'Berhasil', detail: 'Keyword ditambahkan' }); this.newKeyword.set(''); this.loadKeywords(); },
      error: () => this.messageService.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal menambahkan keyword' })
    });
  }

  deleteKeyword(id: number) {
    this.filterService.remove(id).subscribe({
      next: () => { this.messageService.add({ severity: 'success', summary: 'Berhasil', detail: 'Keyword dihapus' }); this.loadKeywords(); },
      error: () => this.messageService.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal menghapus keyword' })
    });
  }
}
