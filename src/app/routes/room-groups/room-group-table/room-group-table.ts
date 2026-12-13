import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { UpdateRoomGroupDialog } from '../dialog/update-room-group-dialog';
import { Component, inject, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { HotToastService } from '@ngxpert/hot-toast';
import { filter, switchMap } from 'rxjs';
import {
    RoomGroup,
    RoomGroupWithCountRows,
} from 'src/app/core/models/room-groups';
import { RoomGroupData } from 'src/app/core/services/room-group';
import { Confirm, Tag } from 'src/app/shared/components';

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
    private readonly roomGroupApi = inject(RoomGroupData);
    private readonly toast = inject(HotToastService);
    readonly total = input(0);
    readonly pageIndex = input(0);
    readonly pageSize = input(10);
    readonly pageChanged = output<PageEvent>();
    readonly updated = output<void>();
    readonly deleted = output<void>();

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

    openDeleteRoomGroupDialog(group: RoomGroup): void {
        this.dialog
            .open(Confirm, {
                width: '400px',
                data: {
                    title: '删除房间分组',
                    description: `确定删除房间分组“${group.name}”吗？删除后该分组下的房间将解除关联。`,
                },
            })
            .afterClosed()
            .pipe(
                filter((result) => result === true),
                switchMap(() => this.roomGroupApi.delete(group.id))
            )
            .subscribe({
                next: (res) => {
                    if (res.status === 200) {
                        this.toast.success('删除房间分组成功🚀', {
                            duration: 500,
                        });
                        this.deleted.emit();
                    } else {
                        this.toast.error(
                            '删除房间分组失败：' +
                                (res.error?.message ?? '请稍后再试')
                        );
                    }
                },
                error: () => {
                    this.toast.error('删除房间分组失败，请稍后再试');
                },
            });
    }
}
