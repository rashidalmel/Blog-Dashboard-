import { Component, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ToastService, Toast } from '../../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.scss']
})
export class ToastComponent implements OnDestroy {
  toasts: Toast[] = [];
  private sub: Subscription;

  constructor(private toastService: ToastService, private cdr: ChangeDetectorRef) {
    this.sub = this.toastService.getToasts().subscribe((t: Toast[]) => {
      this.toasts = t;
      this.cdr.detectChanges(); // Ensure the view updates
    });
  }

  trackById(index: number, t: Toast) {
    return t.id;
  }

  remove(id: number) {
    this.toastService.remove(id);
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
