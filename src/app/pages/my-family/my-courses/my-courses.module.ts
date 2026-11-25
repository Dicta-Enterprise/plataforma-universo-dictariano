import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MyCoursesRoutingModule } from './my-courses-routing.module';
import { MyCoursesComponent } from './my-courses.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [MyCoursesComponent],
  imports: [CommonModule, FormsModule, MyCoursesRoutingModule, SharedModule],
})
export class MyCoursesModule {}
