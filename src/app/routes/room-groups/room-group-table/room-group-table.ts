import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { UpdateRoomGroupDialog } from '../dialog/update-room-group-dialog';
import { Component, inject, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
    RoomGroup,
    RoomGroupWithCountRows,
} from 'src/app/core/models/room-groups';
import { Tag } from 'src/app/shared/components';

@Component({
    imports: [
        MatPaginatorModule,
        MatDialogModule,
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
    private readonly dialog = inject(MatDialog);
    readonly total = input(0);
    readonly pageIndex = input(0);
    readonly pageSize = input(10);
    readonly pageChanged = output<PageEvent>();
    readonly updated = output<void>();

    protected displayedColumns = [
        'no',
        'code',
        'name',
        'type',
        'sortOrder',
        'active',
        'action',
    ];
    protected roomGroups = input.required<RoomGroupWithCountRows>();

    openUpdateRoomGroupDialog(group: RoomGroup): void {
        this.dialog
            .open(UpdateRoomGroupDialog, {
                data: {
                    groupId: group.id,
                    type: group.type,
                    code: group.code,
                    name: group.name,
                    sortOrder: group.sortOrder,
                    active: group.active,
                },
            })
            .afterClosed()
            .subscribe((result) => {
                if (result) {
                    this.updated.emit();
                }
            });
    }
}
