import {
  Component,
  ElementRef,
  Injector,
  OnInit,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatInputModule } from '@angular/material/input';

import { PostsService } from '../post.service';

@Component({
  selector: 'app-post-list',
  imports: [FormsModule, MatExpansionModule, MatButtonModule, MatInputModule],
  templateUrl: './post-list.component.html',
  styleUrl: './post-list.component.css',
})
export class PostListComponent implements OnInit {
  private readonly postsService = inject(PostsService);
  private readonly injector = inject(Injector);

  protected readonly posts = this.postsService.posts;
  /** Id of the post currently being edited, or null. Only one at a time. */
  protected readonly editingId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  private readonly editTitle = viewChild<ElementRef<HTMLInputElement>>('editTitle');

  ngOnInit(): void {
    this.postsService.loadPosts();
  }

  onEdit(postId: string): void {
    this.saveError.set(null);
    this.editingId.set(postId);
    afterNextRender(() => this.editTitle()?.nativeElement.focus(), { injector: this.injector });
  }

  onCancel(): void {
    this.editingId.set(null);
    this.saveError.set(null);
  }

  onSave(form: NgForm, postId: string): void {
    if (form.invalid || this.saving()) {
      return;
    }
    this.saving.set(true);
    this.saveError.set(null);
    this.postsService.updatePost(postId, form.value.title.trim(), form.value.content.trim()).subscribe({
      next: () => {
        this.saving.set(false);
        this.editingId.set(null);
      },
      error: () => {
        this.saving.set(false);
        this.saveError.set('Could not save your changes. Please try again.');
      },
    });
  }

  onDelete(postId: string): void {
    this.postsService.deletePost(postId);
  }
}
