import { Injectable, effect, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MotionService {
  readonly motionPaused = signal<boolean>(
    typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  );

  constructor() {
    effect(() => {
      if (typeof document !== 'undefined') {
        document.body.classList.toggle('motion-paused', this.motionPaused());
      }
    });
  }

  toggle(): void {
    this.motionPaused.update((v) => !v);
  }
}
