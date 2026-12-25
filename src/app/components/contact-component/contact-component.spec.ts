import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactComponent } from './contact-component';

describe('ContactComponent', () => {
  let fixture: ComponentFixture<ContactComponent>;
  let element: HTMLElement;
  const fetchMock = vi.fn();
  const message = {
    name: 'Someone',
    email: 'someone@example.com',
    phone: '',
    comments: 'Hello there',
  };

  const field = (name: string) =>
    element.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`)!;

  const fillIn = (values: Record<string, string>) => {
    for (const [name, value] of Object.entries(values)) field(name).value = value;
  };

  const submit = () => element.querySelector('button')!.click();

  const submitAndGetStatus = async () => {
    submit();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(element.querySelector('.status')?.textContent?.trim()).not.toBe('');
    });
    return element.querySelector('.status')!.textContent;
  };

  beforeEach(async () => {
    vi.stubGlobal('fetch', fetchMock.mockReset());
    await TestBed.configureTestingModule({
      imports: [ContactComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ContactComponent);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should submit without a phone number and confirm', async () => {
    fetchMock.mockResolvedValue({ ok: true });
    fillIn(message);
    expect(await submitAndGetStatus()).toContain('Thank you');
    expect(JSON.parse(fetchMock.mock.lastCall![1].body)).toEqual(message);
    expect(field('comments').value).toBe('');
  });

  it('should show an error and keep the message when sending fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    fillIn(message);
    expect(await submitAndGetStatus()).toContain('Something went wrong');
    expect(field('comments').value).toBe(message.comments);
  });

  it.each(['name', 'email', 'comments'])('should not submit without %s', (name) => {
    fillIn({ ...message, [name]: '' });
    submit();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('should not submit an invalid email', () => {
    fillIn({ ...message, email: 'not an email' });
    submit();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
