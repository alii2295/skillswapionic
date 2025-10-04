import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ValidateQrPage } from './validate-qr.page';

describe('ValidateQrPage', () => {
  let component: ValidateQrPage;
  let fixture: ComponentFixture<ValidateQrPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ValidateQrPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
