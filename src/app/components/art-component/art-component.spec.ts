import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArtComponent } from './art-component';

describe('ArtComponent', () => {
  let component: ArtComponent;
  let fixture: ComponentFixture<ArtComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArtComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ArtComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
