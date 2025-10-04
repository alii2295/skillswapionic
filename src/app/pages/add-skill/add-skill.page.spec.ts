import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddSkillPage } from './add-skill.page';

describe('AddSkillPage', () => {
  let component: AddSkillPage;
  let fixture: ComponentFixture<AddSkillPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AddSkillPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
