import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { PostListComponent } from './post-list.component';
import { POSTS_API_URL } from '../post.service';

describe('PostListComponent editing', () => {
  let http: HttpTestingController;

  async function setup() {
    await TestBed.configureTestingModule({
      imports: [PostListComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(PostListComponent);
    fixture.detectChanges();
    http.expectOne(POSTS_API_URL).flush({
      message: 'ok',
      posts: [{ _id: 'a', title: 'Old title', content: 'Old content' }],
    });
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  const button = (el: HTMLElement, label: string) =>
    [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === label)!;

  async function setValue(fixture: { whenStable(): Promise<unknown> }, input: HTMLInputElement | HTMLTextAreaElement, value: string) {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  it('opens the editor prefilled and saves changes', async () => {
    const { fixture, el } = await setup();
    button(el, 'Edit').click();
    await fixture.whenStable();

    const title = el.querySelector<HTMLInputElement>('input[name="title"]')!;
    const content = el.querySelector<HTMLTextAreaElement>('textarea[name="content"]')!;
    expect(title.value).toBe('Old title');
    expect(content.value).toBe('Old content');

    await setValue(fixture, title, '  New title ');
    await setValue(fixture, content, 'New content');
    button(el, 'Save changes').click();
    await fixture.whenStable();

    const req = http.expectOne(`${POSTS_API_URL}/a`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ title: 'New title', content: 'New content' });
    req.flush({ message: 'Post updated' });
    await fixture.whenStable();

    expect(el.querySelector('form')).toBeNull();
    expect(el.textContent).toContain('New title');
    expect(el.textContent).toContain('New content');
  });

  it('cancel discards edits without a request', async () => {
    const { fixture, el } = await setup();
    button(el, 'Edit').click();
    await fixture.whenStable();
    await setValue(fixture, el.querySelector<HTMLInputElement>('input[name="title"]')!, 'Changed');
    button(el, 'Cancel').click();
    await fixture.whenStable();

    http.expectNone(`${POSTS_API_URL}/a`);
    expect(el.querySelector('form')).toBeNull();
    expect(el.textContent).toContain('Old title');
  });

  it('does not save an empty title', async () => {
    const { fixture, el } = await setup();
    button(el, 'Edit').click();
    await fixture.whenStable();
    await setValue(fixture, el.querySelector<HTMLInputElement>('input[name="title"]')!, '');
    button(el, 'Save changes').click();
    await fixture.whenStable();

    http.expectNone(`${POSTS_API_URL}/a`);
    expect(el.querySelector('form')).not.toBeNull();
  });

  it('keeps the editor open and shows an error when saving fails', async () => {
    const { fixture, el } = await setup();
    button(el, 'Edit').click();
    await fixture.whenStable();
    button(el, 'Save changes').click();
    await fixture.whenStable();
    http.expectOne(`${POSTS_API_URL}/a`).flush({}, { status: 500, statusText: 'Error' });
    await fixture.whenStable();

    expect(el.querySelector('form')).not.toBeNull();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Could not save');
  });
});
