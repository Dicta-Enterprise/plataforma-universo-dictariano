import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-certificate-confirm-modal',
  templateUrl: './certificate-confirm-modal.component.html',
})
export class CertificateConfirmModalComponent {
  @Input() isOpen = false;
  @Input() nombre = '';
  @Input() apellido = '';
  @Input() accentClass = 'bg-padre hover:opacity-90 text-black';

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm(): void {
    this.confirmed.emit();
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
