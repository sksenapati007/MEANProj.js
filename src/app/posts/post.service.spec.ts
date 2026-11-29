import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { POSTS_API_URL, PostsService } from './post.service';

describe('PostsService', () => {
  let service: PostsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PostsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads posts and maps _id to id', () => {
    service.loadPosts();
    http.expectOne(POSTS_API_URL).flush({
      message: 'ok',
      posts: [{ _id: 'a1', title: 'T', content: 'C' }],
    });
    expect(service.posts()).toEqual([{ id: 'a1', title: 'T', content: 'C' }]);
  });

  it('adds a post using the id returned by the API', () => {
    service.addPost('T', 'C');
    const req = http.expectOne(POSTS_API_URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ title: 'T', content: 'C' });
    req.flush({ message: 'ok', postId: 'new' });
    expect(service.posts()).toEqual([{ id: 'new', title: 'T', content: 'C' }]);
  });

  it('removes a post after a successful delete', () => {
    service.loadPosts();
    http.expectOne(POSTS_API_URL).flush({
      message: 'ok',
      posts: [
        { _id: 'a', title: 'A', content: 'a' },
        { _id: 'b', title: 'B', content: 'b' },
      ],
    });
    service.deletePost('a');
    const req = http.expectOne(`${POSTS_API_URL}/a`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ message: 'Post Deleted!' });
    expect(service.posts().map((p) => p.id)).toEqual(['b']);
  });
});
