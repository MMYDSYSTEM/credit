import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Alertas } from './shared/ui/alertas/alertas';

@Component({
  imports: [RouterOutlet, Alertas],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
