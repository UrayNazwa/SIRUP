import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { KeywordFilter } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class FilterService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/filter`;

  getAll() {
    return this.http.get<KeywordFilter[]>(this.apiUrl);
  }

  add(keyword: string) {
    return this.http.post(this.apiUrl, { keyword });
  }

  remove(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
