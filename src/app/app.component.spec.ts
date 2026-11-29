import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AppComponent } from './app.component';
import { POSTS_API_URL } from './posts/post.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('renders the header, form and empty state', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne(POSTS_API_URL).flush({ message: 'ok', posts: [] });
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('My Messages');
    expect(el.querySelector('form')).toBeTruthy();
    expect(el.querySelector('.info-text')?.textContent).toContain('No Posts Found!');
  });

  it('lists posts returned by the API', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne(POSTS_API_URL)
      .flush({ message: 'ok', posts: [{ _id: '1', title: 'Hello', content: 'World' }] });
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('mat-expansion-panel').length).toBe(1);
    expect(el.textContent).toContain('Hello');
  });
});
