import { Component, signal } from '@angular/core';

// TODO: nothing handles this yet, the future API should email the submission from here.
// It receives { name, email, phone, comments } as JSON, where phone may be empty
const CONTACT_URL = '/api/contact';

@Component({
  selector: 'contact-component',
  imports: [],
  templateUrl: './contact-component.html',
  styleUrl: './contact-component.scss',
})
export class ContactComponent {
  protected status = signal<'idle' | 'sending' | 'success' | 'error'>('idle');

  /** The browser only submits the form once every field is valid */
  protected async send(event: Event, form: HTMLFormElement) {
    event.preventDefault();
    if (this.status() === 'sending') return;

    this.status.set('sending');
    try {
      const response = await fetch(CONTACT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!response.ok) throw new Error(`Contact form failed with status ${response.status}`);
      form.reset();
      this.status.set('success');
    } catch (error) {
      console.error(error);
      this.status.set('error');
    }
  }
}
