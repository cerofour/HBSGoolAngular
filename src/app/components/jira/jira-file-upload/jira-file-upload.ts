import { Component, input, model, signal } from '@angular/core';
import { formatFileSize } from '../../../utils/jira-utils';

@Component({
  selector: 'app-jira-file-upload',
  standalone: true,
  template: `
    <div class="w-full flex flex-col gap-1.5">
      @if (label()) {
        <label [for]="inputId()" class="text-sm font-medium text-gray-700">
          {{ label() }}
        </label>
      }

      <div
        class="relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors"
        [class.border-primary]="isDragging()"
        [class.bg-primary/5]="isDragging()"
        [class.border-gray-300]="!isDragging()"
        [class.bg-gray-50]="!isDragging()"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onDrop($event)"
      >
        <input
          #fileInput
          [id]="inputId()"
          type="file"
          multiple
          [accept]="accept()"
          [disabled]="disabled()"
          class="hidden"
          (change)="onFileSelected($event)"
        />

        <i class="ph ph-cloud-arrow-up text-3xl text-primary mb-2"></i>
        <p class="text-sm text-gray-700 font-medium">
          Arrastra tus archivos aquí o
          <button
            type="button"
            class="text-primary underline hover:text-primary-hard font-semibold cursor-pointer disabled:opacity-50"
            [disabled]="disabled()"
            (click)="fileInput.click()"
          >
            selecciónalos desde tu equipo
          </button>
        </p>
        @if (hint()) {
          <p class="text-xs text-gray-500 mt-1">{{ hint() }}</p>
        }
      </div>

      @if (files().length > 0) {
        <ul class="mt-2 divide-y divide-gray-200 rounded-md border border-gray-200 bg-white">
          @for (file of files(); track fileKey(file)) {
            <li class="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <div class="flex items-center gap-2 min-w-0">
                <i class="ph ph-paperclip text-gray-500 shrink-0"></i>
                <span class="truncate font-medium text-gray-800">{{ file.name }}</span>
                <span class="text-xs text-gray-500 shrink-0">({{ formatSize(file.size) }})</span>
              </div>
              <button
                type="button"
                class="text-xs font-medium text-danger hover:text-danger-dark cursor-pointer shrink-0 disabled:opacity-50"
                [disabled]="disabled()"
                (click)="removeFile(file)"
              >
                Quitar
              </button>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class JiraFileUploadComponent {
  label = input<string>('Archivos Adjuntos');
  hint = input<string>('');
  accept = input<string>('image/*,.pdf,.txt,.log,.doc,.docx,.xls,.xlsx,.csv,.zip');
  disabled = input<boolean>(false);
  inputId = input<string>(`jira-files-${Math.random().toString(36).slice(2, 9)}`);

  files = model<File[]>([]);
  protected readonly isDragging = signal(false);
  protected readonly formatSize = formatFileSize;

  onFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (!target.files?.length) {
      return;
    }
    this.appendFiles(Array.from(target.files));
    target.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.disabled()) {
      this.isDragging.set(true);
    }
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    if (this.disabled() || !event.dataTransfer?.files?.length) {
      return;
    }
    this.appendFiles(Array.from(event.dataTransfer.files));
  }

  removeFile(fileToRemove: File): void {
    const keyToRemove = this.fileKey(fileToRemove);
    this.files.update((current) => current.filter((item) => this.fileKey(item) !== keyToRemove));
  }

  protected fileKey(file: File): string {
    return `${file.name}-${file.size}-${file.lastModified}`;
  }

  private appendFiles(incoming: File[]): void {
    const nonEmpty = incoming.filter((f) => f.size > 0);
    if (nonEmpty.length === 0) {
      return;
    }
    this.files.update((current) => {
      const existingKeys = new Set(current.map((f) => this.fileKey(f)));
      const uniqueNew = nonEmpty.filter((f) => !existingKeys.has(this.fileKey(f)));
      return [...current, ...uniqueNew];
    });
  }
}
