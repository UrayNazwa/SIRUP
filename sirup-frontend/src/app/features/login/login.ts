import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, PasswordModule, ToastModule],
  providers: [MessageService],
  templateUrl: './login.html',
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private messageService = inject(MessageService);

  email = signal('');
  password = signal('');
  loading = signal(false);

  onLogin() {
    if (!this.email() || !this.password()) {
      this.messageService.add({severity: 'warn', summary: 'Peringatan', detail: 'Email dan password harus diisi'});
      return;
    }

    this.loading.set(true);
    this.authService.login({ email: this.email(), password: this.password() })
      .subscribe({
        next: (success) => {
          this.loading.set(false);
          if (success) {
            this.router.navigate(['home']);
          } else {
            this.messageService.add({severity: 'error', summary: 'Login Gagal', detail: 'Email atau password salah'});
          }
        },
        error: () => {
          this.loading.set(false);
          this.messageService.add({severity: 'error', summary: 'Error', detail: 'Terjadi kesalahan server'});
        }
      });
  }
}
