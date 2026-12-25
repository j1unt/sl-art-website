import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HeaderComponent } from './header-component';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle the menu, and close it when a link is chosen', async () => {
    const element: HTMLElement = fixture.nativeElement;
    const button = element.querySelector<HTMLButtonElement>('.menu-button')!;
    const nav = element.querySelector('nav')!;
    const expectOpen = async (open: boolean) => {
      await fixture.whenStable();
      expect(button.getAttribute('aria-expanded')).toBe(String(open));
      expect(nav.classList.contains('open')).toBe(open);
    };

    await expectOpen(false);
    button.click();
    await expectOpen(true);
    button.click();
    await expectOpen(false);
    button.click();
    await expectOpen(true);
    element.querySelector<HTMLButtonElement>('.nav-button')!.click();
    await expectOpen(false);
  });
});
