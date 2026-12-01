import { Component, input } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { RoomGroupWithCountRows } from 'src/app/core/models/room-groups';

@Component({
    imports: [MatTableModule],
    selector: 'app-room-group-table',
    styleUrl: './room-group-table.scss',
    templateUrl: './room-group-table.html',
})
export class RoomGroupTable {
    protected displayedColumns = ['no', 'code', 'name'];
    protected roomGroups = input.required<RoomGroupWithCountRows>();
}
