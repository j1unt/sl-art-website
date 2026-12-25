import { Component, ChangeDetectionStrategy, signal } from '@angular/core';

// TODO: nothing handles this yet, point it at the newsletter provider or backend once there is one
const SIGN_UP_URL = '/api/newsletter';

@Component({
  selector: 'footer-component',
  imports: [],
  templateUrl: './footer-component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './footer-component.scss',
})
export class FooterComponent {
  protected status = signal<'idle' | 'sending' | 'success' | 'error'>('idle');

  /** The browser only submits the form once the email is valid */
  protected async signUp(event: Event, emailInput: HTMLInputElement) {
    event.preventDefault();
    if (this.status() === 'sending') return;

    this.status.set('sending');
    try {
      const response = await fetch(SIGN_UP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput.value }),
      });
      if (!response.ok) throw new Error(`Sign up failed with status ${response.status}`);
      emailInput.value = '';
      this.status.set('success');
    } catch (error) {
      console.error(error);
      this.status.set('error');
    }
  }
}
