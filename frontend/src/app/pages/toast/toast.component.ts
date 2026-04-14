import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports:[CommonModule],
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css']
})
export class ToastComponent implements OnInit {
  @Input() message = '';
  @Input() type: 'success' | 'error' = 'success';

  show = true;

  ngOnInit() {
    setTimeout(() => {
      this.show = false;
    }, 3000); // auto-hide in 3 seconds
  }
}