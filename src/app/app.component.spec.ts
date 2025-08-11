import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { UsersService } from './users.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
    }).compileComponents();
  });

  function getEl<T extends HTMLElement>(fixture: any, selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function getAll<T extends HTMLElement>(fixture: any, selector: string): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector)) as T[];
  }

  function setInputValue(input: HTMLInputElement, value: string, fixture: any) {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function setSelectValue(
    select: HTMLSelectElement,
    value: string,
    fixture: any
  ) {
    select.value = value;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it("should have the 'angular-users-app' title", () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('angular-users-app');
  });

  it('should render heading text', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const h1 = getEl<HTMLHeadingElement>(fixture, 'h1');
    expect(h1?.textContent).toContain('Пользователи');
  });

  it('should list all users initially', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const items = getAll<HTMLLIElement>(fixture, '.users__item');
    expect(items.length).toBe(5);
  });

  it('should filter users by search term', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const input = getEl<HTMLInputElement>(fixture, '.users__search');
    setInputValue(input, 'Иван', fixture);
    const items = getAll<HTMLLIElement>(fixture, '.users__item');
    const texts = items.map((li) => li.textContent?.trim() ?? '');
    expect(items.length).toBe(2);
    expect(texts.some((t) => t.includes('Иван Петров'))).toBeTrue();
    expect(texts.some((t) => t.includes('Анна Иванова'))).toBeTrue();
  });

  it('should filter users by status', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const select = getEl<HTMLSelectElement>(fixture, '.users__filter');
    setSelectValue(select, 'active', fixture);
    expect(getAll<HTMLLIElement>(fixture, '.users__item').length).toBe(3);
    setSelectValue(select, 'inactive', fixture);
    expect(getAll<HTMLLIElement>(fixture, '.users__item').length).toBe(2);
  });

  it('should show selected email, then hide it on search/filter change', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const firstItem = getAll<HTMLLIElement>(fixture, '.users__item')[0];
    firstItem.click();
    fixture.detectChanges();
    expect(getEl<HTMLElement>(fixture, '.users__email').textContent).toContain(
      '@'
    );

    // change search - should clear email
    const input = getEl<HTMLInputElement>(fixture, '.users__search');
    setInputValue(input, 'Петр', fixture);
    expect(getEl<HTMLElement>(fixture, '.users__email')).toBeFalsy();

    // select again and then change filter - should clear email
    const itemsAfter = getAll<HTMLLIElement>(fixture, '.users__item');
    if (itemsAfter.length > 0) {
      itemsAfter[0].click();
      fixture.detectChanges();
      expect(getEl<HTMLElement>(fixture, '.users__email')).toBeTruthy();
      const select = getEl<HTMLSelectElement>(fixture, '.users__filter');
      setSelectValue(select, 'inactive', fixture);
      expect(getEl<HTMLElement>(fixture, '.users__email')).toBeFalsy();
    }
  });

  it('should add and remove users via service and reflect in the list', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const service = TestBed.inject(UsersService);
    fixture.detectChanges();

    expect(getAll<HTMLLIElement>(fixture, '.users__item').length).toBe(5);

    service.addUser({
      name: 'Новый Пользователь',
      email: 'new@example.com',
      active: false,
    });
    fixture.detectChanges();
    expect(getAll<HTMLLIElement>(fixture, '.users__item').length).toBe(6);

    const addedId = service.users().at(-1)!.id;
    service.removeUser(addedId);
    fixture.detectChanges();
    expect(getAll<HTMLLIElement>(fixture, '.users__item').length).toBe(5);
  });

  it('should toggle activity and reflect in filtered view', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const service = TestBed.inject(UsersService);
    fixture.detectChanges();

    // Set filter to active
    const select = getEl<HTMLSelectElement>(fixture, '.users__filter');
    setSelectValue(select, 'active', fixture);
    const initialActiveCount = getAll<HTMLLIElement>(
      fixture,
      '.users__item'
    ).length; // 3
    expect(initialActiveCount).toBe(3);

    // Pick an inactive user and toggle to active -> count should increase
    const inactiveUser = service.users().find((u) => !u.active)!;
    service.toggleActive(inactiveUser.id);
    fixture.detectChanges();
    expect(getAll<HTMLLIElement>(fixture, '.users__item').length).toBe(
      initialActiveCount + 1
    );

    // Toggle back -> count should decrease
    service.toggleActive(inactiveUser.id);
    fixture.detectChanges();
    expect(getAll<HTMLLIElement>(fixture, '.users__item').length).toBe(
      initialActiveCount
    );
  });
});
