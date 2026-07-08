import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { SirupPacket } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class ProjectService {

  private http = inject(HttpClient);
  private scraperUrl = `${environment.apiUrl}/scraper`;
  private notifUrl = `${environment.apiUrl}/notification`;

  getProjects() {
    return this.http.get<SirupPacket[]>(`${this.scraperUrl}/projects`);
  }

  runScraper() {
    return this.http.post<{ message: string, newItems: number }>(
      `${this.scraperUrl}/run`,
      {}
    );
  }

  sendNotification() {
    return this.http.post<{ message: string }>(
      `${this.notifUrl}/send`,
      {}
    );
  }

  sendEmail() {
  return this.http.post<{ message: string }>(
    `${this.notifUrl}/send-email`, 
    {}
  );
}

}

