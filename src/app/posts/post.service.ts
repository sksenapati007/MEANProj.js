import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';

import { Post } from './post.model';

export const POSTS_API_URL = 'http://localhost:3000/api/posts';

interface ApiPost {
  _id: string;
  title: string;
  content: string;
}

@Injectable({ providedIn: 'root' })
export class PostsService {
  private readonly http = inject(HttpClient);
  private readonly postsState = signal<Post[]>([]);

  /** Read-only view of the current posts. */
  readonly posts = this.postsState.asReadonly();

  loadPosts(): void {
    this.http
      .get<{ message: string; posts: ApiPost[] }>(POSTS_API_URL)
      .pipe(
        map((res) =>
          res.posts.map((p) => ({ id: p._id, title: p.title, content: p.content })),
        ),
      )
      .subscribe((posts) => this.postsState.set(posts));
  }

  addPost(title: string, content: string): void {
    this.http
      .post<{ message: string; postId: string }>(POSTS_API_URL, { title, content })
      .subscribe((res) =>
        this.postsState.update((posts) => [...posts, { id: res.postId, title, content }]),
      );
  }

  /**
   * Saves an edited post. Returns an Observable so the caller can react to
   * success (close the editor) or failure (keep it open and show an error).
   */
  updatePost(postId: string, title: string, content: string): Observable<void> {
    return this.http
      .put<{ message: string }>(`${POSTS_API_URL}/${encodeURIComponent(postId)}`, {
        title,
        content,
      })
      .pipe(
        tap(() =>
          this.postsState.update((posts) =>
            posts.map((p) => (p.id === postId ? { ...p, title, content } : p)),
          ),
        ),
        map(() => undefined),
      );
  }

  deletePost(postId: string): void {
    this.http
      .delete(`${POSTS_API_URL}/${encodeURIComponent(postId)}`)
      .subscribe(() =>
        this.postsState.update((posts) => posts.filter((p) => p.id !== postId)),
      );
  }
}
