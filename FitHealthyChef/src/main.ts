import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import {appConfig} from "./app/app.conf";

bootstrapApplication(AppComponent, appConfig)
  .then(r => console.log(`Bootstrap success`))
  .catch(err => console.error(err));
