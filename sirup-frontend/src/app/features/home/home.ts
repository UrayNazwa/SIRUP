import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { AvatarModule } from 'primeng/avatar';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonModule, DrawerModule, AvatarModule, MenuModule],
  templateUrl: './home.html',
})
export class DashboardComponent {
  private authService = inject(AuthService);
  sidebarVisible = signal(false);

  sidebarMenu = [
    { label: 'Dashboard', icon: 'pi pi-home', route: '/home' },
    { label: 'Project', icon: 'pi pi-box', route: '/home/project' },
    { label: 'Daftar Email', icon: 'pi pi-envelope', route: '/home/email-list' }, // Menu Baru
    { label: 'Filter Keyword', icon: 'pi pi-filter', route: '/home/filter-keyword' },
    { label: 'Pengaturan', icon: 'pi pi-cog', route: '/home/pengaturan' },
  ];

  userMenuItems: MenuItem[] = [
    { label: 'Keluar', icon: 'pi pi-sign-out', command: () => this.authService.logout() }
  ];
}
