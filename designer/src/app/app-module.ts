import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { App } from './app';
import { appRoutes } from './app.routes';
import { EntityListComponent } from './components/entity-list.component';
import { EntityEditorComponent } from './components/entity-editor.component';
import { SchemaVisualComponent } from './components/schema-visual.component';
import { JsonViewComponent } from './components/json-view.component';
import { DesignService } from './services/design.service';

@NgModule({
  declarations: [App],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    RouterModule.forRoot(appRoutes),
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    EntityListComponent,
    EntityEditorComponent,
    SchemaVisualComponent,
    JsonViewComponent,
  ],
  providers: [provideBrowserGlobalErrorListeners(), DesignService],
  bootstrap: [App],
})
export class AppModule {}
