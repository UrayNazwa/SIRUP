import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { EmailSubscriber } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class EmailService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/notification/emails`;

  getAll() {
    return this.http.get<EmailSubscriber[]>(this.apiUrl);
  }

  add(email: string) {
    return this.http.post(this.apiUrl, { email });
  }

  remove(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
