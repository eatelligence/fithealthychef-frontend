import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminDatabasePage } from './admin-database.page';

describe('AdminDatabasePage', () => {
  let component: AdminDatabasePage;
  let fixture: ComponentFixture<AdminDatabasePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminDatabasePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
