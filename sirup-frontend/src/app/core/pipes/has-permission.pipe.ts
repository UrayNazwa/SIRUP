import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'hasPermission',
  standalone: true
})
export class HasPermissionPipe implements PipeTransform {
  transform(resource: string, action: string): boolean {
    // Logika cek permission disini. Return true dulu untuk demo.
    return true;
  }
}
