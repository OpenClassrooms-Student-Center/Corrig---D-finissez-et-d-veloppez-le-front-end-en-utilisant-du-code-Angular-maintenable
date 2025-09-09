import { Component, Input } from '@angular/core';
import { HeaderPage } from 'src/app/core/models/HeaderPage';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  @Input("headerPage")
  public headerPage!: HeaderPage;
}
