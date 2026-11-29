import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';

import { PostsService } from '../post.service';

@Component({
  selector: 'app-post-list',
  imports: [MatExpansionModule, MatButtonModule],
  templateUrl: './post-list.component.html',
  styleUrl: './post-list.component.css',
})
export class PostListComponent implements OnInit {
  private readonly postsService = inject(PostsService);
  protected readonly posts = this.postsService.posts;

  ngOnInit(): void {
    this.postsService.loadPosts();
  }

  onDelete(postId: string): void {
    this.postsService.deletePost(postId);
  }
}
