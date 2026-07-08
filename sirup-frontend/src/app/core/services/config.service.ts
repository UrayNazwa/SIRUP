import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { ScraperConfig } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/config`;

  getConfig() {
    return this.http.get<ScraperConfig>(this.apiUrl);
  }

  updateConfig(data: Partial<ScraperConfig>) {
    return this.http.put<ScraperConfig>(this.apiUrl, data);
  }

  addSchedule(time: string) {
    return this.http.post(`${this.apiUrl}/schedules`, { time });
  }

  removeSchedule(id: number) {
    return this.http.delete(`${this.apiUrl}/schedules/${id}`);
  }
}
