import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RoomGroupWithCountRows } from 'src/app/core/models/room-groups';
import { Tag } from 'src/app/shared/components';

@Component({
    imports: [
        MatTableModule,
        MatButtonModule,
        MatTooltipModule,
        MatIconModule,
        Tag,
    ],
    selector: 'app-room-group-table',
    styleUrl: './room-group-table.scss',
    templateUrl: './room-group-table.html',
})
export class RoomGroupTable {
    protected displayedColumns = [
        'no',
        'code',
        'name',
        'type',
        'sortOrder',
        'action',
    ];
    protected roomGroups = input.required<RoomGroupWithCountRows>();
}
