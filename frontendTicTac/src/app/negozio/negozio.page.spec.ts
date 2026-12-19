import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NegozioPage } from './negozio.page';

describe('NegozioPage', () => {
  let component: NegozioPage;
  let fixture: ComponentFixture<NegozioPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(NegozioPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
