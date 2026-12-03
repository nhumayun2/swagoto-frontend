import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-[#060607] text-[#f2efe9] flex flex-col items-center justify-center px-4 py-12">
      <div class="w-full max-w-md space-y-6">
        <div class="text-center space-y-2">
          <div class="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-[0.22em] text-[#e8a849]">
            <span class="w-2 h-2 rounded-full bg-[#e63946]"></span>
            <span>Director's Studio CMS</span>
          </div>
          <h1 class="font-display text-4xl sm:text-5xl uppercase text-[#f2efe9]">Admin Sign In</h1>
          <p class="text-xs text-[#8c8881]">Manage 3D films, sections, storyboard acts, inbox &amp; password.</p>
        </div>

        <form (ngSubmit)="submit()" class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-6 sm:p-8 space-y-5 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
          @if (errorMsg()) {
            <div class="rounded-xl border border-[#e63946]/50 bg-[#e63946]/10 px-4 py-3 text-xs font-mono-tech text-[#f2efe9]" role="alert">
              {{ errorMsg() }}
            </div>
          }

          <label class="block space-y-1.5">
            <span class="text-xs font-mono-tech uppercase tracking-wider text-[#8c8881]">Username or Email</span>
            <input
              required
              autocomplete="username"
              type="text"
              name="username"
              [(ngModel)]="username"
              placeholder="swagoto"
              class="w-full rounded-xl bg-[#060607] border border-white/15 px-4 py-3 text-sm text-[#f2efe9] placeholder:text-white/30 focus:outline-none focus:border-[#e8a849]"
            />
          </label>

          <label class="block space-y-1.5">
            <span class="text-xs font-mono-tech uppercase tracking-wider text-[#8c8881]">Password</span>
            <input
              required
              autocomplete="current-password"
              type="password"
              name="password"
              [(ngModel)]="password"
              placeholder="••••••••••••"
              class="w-full rounded-xl bg-[#060607] border border-white/15 px-4 py-3 text-sm text-[#f2efe9] placeholder:text-white/30 focus:outline-none focus:border-[#e8a849]"
            />
          </label>

          <button
            type="submit"
            [disabled]="loading()"
            class="w-full py-3 rounded-full bg-[#e8a849] text-[#060607] text-xs font-bold uppercase tracking-[0.2em] hover:brightness-110 transition-all disabled:opacity-50"
          >
            {{ loading() ? 'Authenticating...' : 'Enter Director Studio →' }}
          </button>
        </form>

        <div class="text-center">
          <a routerLink="/" class="text-xs font-mono-tech uppercase tracking-widest text-[#8c8881] hover:text-[#f2efe9] underline underline-offset-4">
            &larr; Back to Public Portfolio
          </a>
        </div>
      </div>
    </div>
  `,
})
export class AdminLoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  username = '';
  password = '';

  readonly loading = signal(false);
  readonly errorMsg = signal('');

  submit(): void {
    this.loading.set(true);
    this.errorMsg.set('');

    this.auth.login(this.username, this.password).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/admin']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message || 'Invalid credentials. Please try again.');
      },
    });
  }
}
