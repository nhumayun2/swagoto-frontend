import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SiteProfile } from '../../../core/models/portfolio.models';
import { MotionService } from '../../../core/services/motion.service';
import { PortfolioApiService } from '../../../core/services/portfolio-api.service';

@Component({
  selector: 'app-booking-footer',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section id="sec-07" class="relative py-24 sm:py-32 px-4 sm:px-8 max-w-[1440px] mx-auto border-t border-white/10">
      <div class="flex items-center justify-between text-xs font-mono-tech uppercase tracking-[0.2em] text-[#8c8881] mb-12">
        <span>End Credits &amp; Booking Slate</span>
        <span class="text-[#f2efe9]">/07</span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-20">
        <div class="lg:col-span-6 space-y-7 scroll-reveal">
          <h2 class="font-display text-4xl sm:text-6xl uppercase text-[#f2efe9] leading-[0.94]">
            {{ profile().bookingHeading }}
          </h2>
          <p class="text-base sm:text-lg text-[#c7c2b9] max-w-lg leading-relaxed">
            {{ profile().bookingSubtext }}
          </p>

          <div class="space-y-4">
            <div class="flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-cursor="COPY"
                (click)="copyEmail()"
                class="px-6 py-3 rounded-full bg-[#f2efe9] text-[#060607] font-bold text-sm tracking-wide hover:bg-[#e8a849] transition-colors"
              >
                {{ profile().email }}
              </button>
              <span class="text-xs font-mono-tech uppercase tracking-wider text-[#e8a849]" role="status" aria-live="polite">
                {{ copyStatus() }}
              </span>
            </div>

            <div class="text-sm font-mono-tech text-[#c7c2b9]">
              Direct Line / WhatsApp:
              <a [href]="'tel:' + profile().phone" class="text-[#f2efe9] hover:text-[#e8a849] underline underline-offset-4">
                {{ profile().phone }}
              </a>
            </div>
          </div>

          <div class="flex flex-wrap gap-2.5 pt-2">
            <a [href]="profile().youtubeUrl" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-full border border-white/20 text-xs font-mono-tech uppercase tracking-wider hover:border-[#e8a849] hover:text-[#e8a849] transition-colors">YouTube &nearr;</a>
            <a [href]="profile().linkedinUrl" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-full border border-white/20 text-xs font-mono-tech uppercase tracking-wider hover:border-[#e8a849] hover:text-[#e8a849] transition-colors">LinkedIn &nearr;</a>
            <a [href]="profile().facebookUrl" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-full border border-white/20 text-xs font-mono-tech uppercase tracking-wider hover:border-[#e8a849] hover:text-[#e8a849] transition-colors">Facebook &nearr;</a>
            <a [href]="profile().discordUrl" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-full border border-white/20 text-xs font-mono-tech uppercase tracking-wider hover:border-[#e8a849] hover:text-[#e8a849] transition-colors">Discord &nearr;</a>
          </div>
        </div>

        <div class="lg:col-span-6 scroll-reveal">
          <form (ngSubmit)="submitBrief()" #briefForm="ngForm" class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-6 sm:p-8 space-y-5">
            <div class="flex items-center justify-between border-b border-white/10 pb-3">
              <span class="text-xs font-mono-tech uppercase tracking-[0.18em] text-[#e8a849]">Production Brief &rarr; POST /api/contact</span>
              <span class="text-[11px] font-mono-tech text-[#8c8881]">Live API</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label class="block space-y-1.5">
                <span class="text-xs font-mono-tech uppercase tracking-wider text-[#8c8881]">Your Name</span>
                <input required autocomplete="name" type="text" name="name" [(ngModel)]="form.name" placeholder="Producer / Studio" class="w-full rounded-xl bg-[#060607] border border-white/15 px-4 py-2.5 text-sm text-[#f2efe9] placeholder:text-white/30 focus:outline-none focus:border-[#e8a849]" />
              </label>
              <label class="block space-y-1.5">
                <span class="text-xs font-mono-tech uppercase tracking-wider text-[#8c8881]">Email</span>
                <input required autocomplete="email" type="email" name="email" [(ngModel)]="form.email" placeholder="you@studio.com" class="w-full rounded-xl bg-[#060607] border border-white/15 px-4 py-2.5 text-sm text-[#f2efe9] placeholder:text-white/30 focus:outline-none focus:border-[#e8a849]" />
              </label>
            </div>

            <label class="block space-y-1.5">
              <span class="text-xs font-mono-tech uppercase tracking-wider text-[#8c8881]">Production Scope</span>
              <select name="projectType" [(ngModel)]="form.projectType" class="w-full rounded-xl bg-[#060607] border border-white/15 px-4 py-2.5 text-sm text-[#f2efe9] focus:outline-none focus:border-[#e8a849]">
                <option value="Commercial Product 3D Film">Commercial Product 3D Film</option>
                <option value="Animated Short Film / Direction">Animated Short Film / Direction</option>
                <option value="Ghibli / Toon-Shaded Sequence">Ghibli / Toon-Shaded Sequence</option>
                <option value="Studio Recruitment / Collaboration">Studio Recruitment / Collaboration</option>
              </select>
            </label>

            <label class="block space-y-1.5">
              <span class="text-xs font-mono-tech uppercase tracking-wider text-[#8c8881]">Treatment &amp; Schedule</span>
              <textarea required name="message" [(ngModel)]="form.message" rows="3" placeholder="Share your concept, target runtime, and delivery window..." class="w-full rounded-xl bg-[#060607] border border-white/15 px-4 py-2.5 text-sm text-[#f2efe9] placeholder:text-white/30 focus:outline-none focus:border-[#e8a849]"></textarea>
            </label>

            <div class="flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                [disabled]="submitting() || briefForm.invalid"
                class="px-6 py-2.5 rounded-full bg-[#e8a849] text-[#060607] text-xs font-bold uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-50"
              >
                {{ submitting() ? 'Sending...' : 'Send Brief →' }}
              </button>
              <span class="text-xs font-mono-tech" [class.text-[#e8a849]]="!formError()" [class.text-[#e63946]]="formError()" role="status" aria-live="polite">
                {{ formFeedback() }}
              </span>
            </div>
          </form>
        </div>
      </div>

      <!-- Footer Easter Egg: NIGHT TRAIN / H-BOT 048 RUNNER -->
      <div class="rounded-2xl border border-white/15 bg-[#0b0b0d] p-5 sm:p-6 mb-16">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex items-center gap-3">
            <span class="px-2.5 py-1 rounded bg-[#e63946] text-white font-mono-tech text-[10px] font-bold uppercase tracking-widest">Bonus Scene</span>
            <span class="text-xs sm:text-sm font-mono-tech uppercase tracking-wider text-[#f2efe9]">Indefinite Wait &times; H-Bot 048 Runner</span>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-xs font-mono-tech">
            <span class="text-[#8c8881]">FRAMES: <strong class="text-[#f2efe9]">{{ scoreStr() }}</strong></span>
            <span class="text-[#8c8881]">BEST: <strong class="text-[#e8a849]">{{ bestStr() }}</strong></span>
            <button type="button" (click)="triggerJump()" class="px-3 py-1 rounded-full border border-white/25 text-[#f2efe9] hover:border-[#e8a849] hover:text-[#e8a849]">
              Jump [Space]
            </button>
            <button type="button" (click)="toggleGamePause()" class="px-3 py-1 rounded-full border border-white/20 text-[#8c8881] hover:text-[#f2efe9]">
              {{ gamePaused() ? 'Resume Scene' : 'Pause Scene' }}
            </button>
          </div>
        </div>
        <canvas
          #runnerCanvas
          tabindex="0"
          data-cursor="JUMP!"
          (pointerdown)="onCanvasClick()"
          aria-label="H-Bot 048 Night Train Runner mini game. Click or press Space while focused to jump."
          class="w-full h-36 sm:h-44 rounded-xl border border-white/10 bg-[#060607] block cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8a849]"
        ></canvas>
        <p class="mt-2.5 text-[11px] font-mono-tech uppercase tracking-wider text-[#8c8881]">
          Click the frame or focus it &amp; press Space so H-Bot 048 leaps over railway signals while the intercity train passes behind.
        </p>
      </div>

      <footer class="pt-8 border-t border-white/10 space-y-6">
        <div class="font-display text-[11.5vw] sm:text-[10vw] leading-[0.84] uppercase text-center select-none">
          <span class="text-[#f2efe9]">DIRECTED BY </span><span class="text-outline-ivory">SWAGOTO</span>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-4 text-xs font-mono-tech uppercase tracking-widest text-[#8c8881]">
          <span>&copy; 2026 {{ profile().fullName }} &bull; {{ profile().location }}</span>
          <div class="flex flex-wrap items-center gap-5">
            <a routerLink="/admin" class="text-[#e8a849] hover:underline">Director Admin &nearr;</a>
            <button type="button" (click)="replaySlate.emit()" class="hover:text-[#e8a849] transition-colors">Replay Slate</button>
            <a href="#sec-01" class="text-[#f2efe9] hover:text-[#e8a849] transition-colors">Top &uarr;</a>
          </div>
        </div>
      </footer>
    </section>
  `,
})
export class BookingFooterComponent implements AfterViewInit {
  private readonly api = inject(PortfolioApiService);
  private readonly motion = inject(MotionService);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('runnerCanvas') runnerCanvas?: ElementRef<HTMLCanvasElement>;

  readonly profile = input.required<SiteProfile>();
  readonly replaySlate = output<void>();

  readonly copyStatus = signal('');
  readonly submitting = signal(false);
  readonly formFeedback = signal('');
  readonly formError = signal(false);

  readonly gamePaused = signal(false);
  readonly scoreStr = signal('000');
  readonly bestStr = signal('000');

  form = {
    name: '',
    email: '',
    projectType: 'Commercial Product 3D Film',
    message: '',
  };

  private botY = 0;
  private botVy = 0;

  async copyEmail(): Promise<void> {
    const email = this.profile().email;
    try {
      await navigator.clipboard.writeText(email);
      this.copyStatus.set('Copied to clipboard!');
    } catch {
      this.copyStatus.set(`Email: ${email}`);
    }
  }

  submitBrief(): void {
    this.submitting.set(true);
    this.formError.set(false);
    this.formFeedback.set('');

    this.api.submitContact(this.form).subscribe({
      next: () => {
        this.submitting.set(false);
        this.formFeedback.set('Brief received & saved to Director Inbox!');
        this.form = {
          name: '',
          email: '',
          projectType: 'Commercial Product 3D Film',
          message: '',
        };
      },
      error: () => {
        this.submitting.set(false);
        this.formError.set(true);
        this.formFeedback.set('Could not send brief. Please verify fields and retry.');
      },
    });
  }

  triggerJump(): void {
    if (this.botY <= 1) this.botVy = 10.8;
  }

  onCanvasClick(): void {
    this.runnerCanvas?.nativeElement.focus();
    this.triggerJump();
  }

  toggleGamePause(): void {
    this.gamePaused.update((v) => !v);
  }

  ngAfterViewInit(): void {
    const canvas = this.runnerCanvas?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space' && document.activeElement === canvas) {
        e.preventDefault();
        this.triggerJump();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(320, Math.floor(r.width));
      canvas.height = Math.max(130, Math.floor(r.height));
    };
    resize();
    window.addEventListener('resize', resize);

    let score = 0;
    let best = 0;
    let groundOffset = 0;
    let trainOffset = 0;
    const obstacles = [{ x: 520, w: 20, h: 28 }];
    let rafId = 0;

    const tick = () => {
      const w = canvas.width;
      const h = canvas.height;
      const groundY = h - 26;
      ctx.clearRect(0, 0, w, h);

      const trainY = groundY - 68;
      ctx.fillStyle = 'rgba(242,239,233,0.06)';
      ctx.strokeStyle = 'rgba(242,239,233,0.12)';
      ctx.lineWidth = 1;
      for (let tx = -(trainOffset % 140) - 140; tx < w + 140; tx += 140) {
        ctx.fillRect(tx, trainY, 128, 42);
        ctx.strokeRect(tx, trainY, 128, 42);
        ctx.fillStyle = 'rgba(232,168,73,0.16)';
        for (let wx = tx + 14; wx < tx + 114; wx += 26) {
          ctx.fillRect(wx, trainY + 12, 14, 12);
        }
        ctx.fillStyle = 'rgba(242,239,233,0.06)';
      }

      ctx.strokeStyle = 'rgba(232, 168, 73, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(w, groundY); ctx.stroke();

      const paused = this.motion.motionPaused() || this.gamePaused();
      if (!paused) {
        groundOffset += 4.2;
        trainOffset += 1.8;
        this.botY += this.botVy;
        if (this.botY > 0 || this.botVy > 0) this.botVy -= 0.58;
        if (this.botY <= 0) { this.botY = 0; this.botVy = 0; }

        score += 0.15;
        if (score > best) best = score;
        this.scoreStr.set(String(Math.floor(score)).padStart(3, '0'));
        this.bestStr.set(String(Math.floor(best)).padStart(3, '0'));

        obstacles.forEach((ob) => { ob.x -= 4.6; });
        if (obstacles[0].x < -40) {
          obstacles.shift();
          obstacles.push({ x: w + 120 + Math.random() * 200, w: 18 + Math.random() * 14, h: 24 + Math.random() * 14 });
        }

        const ob = obstacles[0];
        if (ob.x < 86 && ob.x + ob.w > 56 && this.botY < ob.h - 4) {
          score = 0;
          ob.x = w + 140;
        }
      }

      ctx.fillStyle = '#e63946';
      for (const ob of obstacles) {
        ctx.fillRect(ob.x, groundY - ob.h, ob.w, ob.h);
      }

      const bx = 56;
      const by = groundY - 34 - this.botY;
      ctx.strokeStyle = '#e8a849';
      ctx.fillStyle = '#141210';
      ctx.lineWidth = 2;
      ctx.fillRect(bx, by, 26, 26);
      ctx.strokeRect(bx, by, 26, 26);
      ctx.fillStyle = '#e8a849';
      ctx.fillRect(bx + 15, by + 7, 7, 5);

      const stride = paused ? 0 : Math.sin(groundOffset * 0.22) * 5;
      ctx.beginPath();
      ctx.moveTo(bx + 8, by + 26); ctx.lineTo(bx + 8 + stride, by + 34);
      ctx.moveTo(bx + 18, by + 26); ctx.lineTo(bx + 18 - stride, by + 34);
      ctx.stroke();

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', resize);
    });
  }
}
