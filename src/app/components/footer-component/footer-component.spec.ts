import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FooterComponent } from './footer-component';

describe('FooterComponent', () => {
  let fixture: ComponentFixture<FooterComponent>;
  let element: HTMLElement;
  let input: HTMLInputElement;
  const fetchMock = vi.fn();

  const signUp = async () => {
    input.value = 'someone@example.com';
    element.querySelector('button')!.click();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(element.querySelector('.status')?.textContent?.trim()).not.toBe('');
    });
    return element.querySelector('.status')!.textContent;
  };

  beforeEach(async () => {
    vi.stubGlobal('fetch', fetchMock.mockReset());
    await TestBed.configureTestingModule({
      imports: [FooterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    element = fixture.nativeElement;
    await fixture.whenStable();
    input = element.querySelector('input')!;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should submit the email and confirm', async () => {
    fetchMock.mockResolvedValue({ ok: true });
    expect(await signUp()).toContain('Thank you');
    expect(JSON.parse(fetchMock.mock.lastCall![1].body)).toEqual({ email: 'someone@example.com' });
    expect(input.value).toBe('');
  });

  it('should show an error and keep the email when signing up fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    expect(await signUp()).toContain('Something went wrong');
    expect(input.value).toBe('someone@example.com');
  });

  it('should not submit an invalid email', () => {
    input.value = 'not an email';
    element.querySelector('button')!.click();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
