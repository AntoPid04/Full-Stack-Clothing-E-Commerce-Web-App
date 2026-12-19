import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssistenzaPage } from './assistenza.page';

describe('AssistenzaPage', () => {
  let component: AssistenzaPage;
  let fixture: ComponentFixture<AssistenzaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AssistenzaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
