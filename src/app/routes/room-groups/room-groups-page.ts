import { PageEvent } from '@angular/material/paginator';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { ListPageResponse } from 'src/app/core/models';
import { RoomGroupWithCountRow } from 'src/app/core/models/room-groups';
import { Breadcrumb } from 'src/app/shared/components';
import { EmptyState } from 'src/app/shared/components/empty-state';
import { RoomGroupTable } from './room-group-table';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { CreateRoomGroupDialog } from './dialog/create-room-group-dialog';

@Component({
    imports: [
        MatMenuModule,
        MatButtonModule,
        MatButtonToggleModule,
        MatIconModule,
        MatTableModule,
        MatCardModule,
        MatProgressBarModule,
        MatProgressSpinnerModule,
        MatSelectModule,
        MatDialogModule,
        ReactiveFormsModule,

        Breadcrumb,
        EmptyState,

        RoomGroupTable,
    ],
    selector: 'app-room-groups-page',
    styleUrl: './room-groups-page.scss',
    templateUrl: './room-groups-page.html',
})
export class RoomGroupsPage {
    protected page = signal(1);
    protected pageSize = signal(10);
    protected total = computed(() => this.roomGroupsResponse()?.count ?? 0);
    private roomGroupsResource = httpResource<
        ListPageResponse<RoomGroupWithCountRow>
    >(
        () =>
            `api/v1/room-groups?page=${this.page()}&pageSize=${this.pageSize()}`
    );
    protected loading = computed(() => this.roomGroupsResource.isLoading());
    protected roomGroupsResponse = computed(() =>
        this.roomGroupsResource.value()
    );
    protected roomGroups = computed(
        () => this.roomGroupsResponse()?.data ?? []
    );

    readonly addRoomGroupDialog = inject(MatDialog);

    onPageChanged(event: PageEvent): void {
        this.page.set(event.pageIndex + 1);
        this.pageSize.set(event.pageSize);
    }

    reloadRoomGroups(): void {
        this.roomGroupsResource.reload();
    }

    openAddRoomGroupDialog(): void {
        const dialogRef = this.addRoomGroupDialog.open(CreateRoomGroupDialog);
        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this.roomGroupsResource.reload();
            }
        });
    }
}
