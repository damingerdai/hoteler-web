import { filter, map, switchMap } from 'rxjs/operators';

import {
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    signal,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { HotToastService } from '@ngxpert/hot-toast';
import { MatButtonModule } from '@angular/material/button';
import {
    MatButtonToggleChange,
    MatButtonToggleModule,
} from '@angular/material/button-toggle';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

import { RoomData } from 'src/app/core/services/room';
import { IRoom, ListPageResponse } from 'src/app/core/models';
import { OrderData } from 'src/app/core/services/order';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import {
    AddCustomerRoomDialog,
    CreateRoomDialog,
    UpdateRoomDialog,
} from './dialog';
import { Breadcrumb, Confirm } from 'src/app/shared/components';
import { EmptyState } from 'src/app/shared/components/empty-state';
import { RoomCard } from './room-card/room-card';
import { RoomTable } from './room-table/room-table';
import { Router } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { form, FormField, validate } from '@angular/forms/signals';

type RoomLayout = 'table' | 'card' | 'carousel';

@Component({
    selector: 'app-room-page',
    templateUrl: './room-page.html',
    styleUrls: ['./room-page.scss'],
    imports: [
        MatMenuModule,
        MatButtonModule,
        MatButtonToggleModule,
        MatIconModule,
        MatTableModule,
        MatCardModule,
        MatProgressSpinnerModule,
        MatProgressBarModule,
        MatSelectModule,
        MatPaginatorModule,
        FormField,

        Breadcrumb,
        EmptyState,
        RoomCard,
        RoomTable,
    ],
})
export class RoomPage {
    private router = inject(Router);
    private dialog = inject(MatDialog);
    private roomApi = inject(RoomData);
    private orderApi = inject(OrderData);
    private toast = inject(HotToastService);

    protected roomStatusMode = signal<0 | 1 | 2>(0);
    protected page = linkedSignal({
        source: this.roomStatusMode,
        computation: () => 1,
    });
    protected pageSize = signal(10);
    protected roomsResource = httpResource<ListPageResponse<IRoom>>(() => {
        const status = this.roomStatusMode();
        return `api/v1/rooms?page=${this.page()}&pageSize=${this.pageSize()}${status === 0 ? '' : `&status=${status}`}`;
    });
    protected roomResponse = computed(() => this.roomsResource.value());
    protected total = computed(() => this.roomResponse()?.count ?? 0);
    protected isLoading = computed(() => this.roomsResource.isLoading());
    protected readonly rooms = computed(() => this.roomResponse()?.data ?? []);
    protected layout = input<RoomLayout>('card');
    protected readonly activeLayout = linkedSignal<RoomLayout>(() =>
        this.layout()
    );
    protected roomStatusForm = form(this.roomStatusMode, (path) => {
        validate(path, ({ value }) => {
            return value() === 0 || value() === 1 || value() === 2
                ? undefined
                : { kind: 'invalidStatus', message: '房间状态不正确' };
        });
    });

    pageChanged(event: { pageIndex: number; pageSize: number }) {
        this.page.set(event.pageIndex + 1);
        this.pageSize.set(event.pageSize);
    }

    public createRoom() {
        const dialogRef = this.dialog.open(CreateRoomDialog, {
            width: '400px',
        });

        dialogRef
            .afterClosed()
            .pipe(
                filter((res) => !!res),
                switchMap((res) => this.roomApi.create(res))
            )
            .subscribe({
                next: () => {
                      this.toast.success('创建房间成功🚀', {
                        duration: 500,
                        position: 'top-right',
                    });
                    this.roomsResource.reload()
                },
                error: (err) => {
                    console.error(err);
                    this.toast.error('创建房间失败，请稍后再试', {
                        duration: 500,
                        position: 'top-right',
                    });
                },
            });
    }


    public updateRoom(room: IRoom) {
        const dialogRef = this.dialog.open(UpdateRoomDialog, {
            width: '400px',
            data: room,
        });
        dialogRef
            .afterClosed()
            .pipe(
                filter((res) => !!res),
                map((res) => {
                    return {
                        ...room,
                        ...res,
                    };
                }),
                switchMap((res) => this.roomApi.update(res))
            )
            .subscribe({
                next: (res) => {
                    if (res.status === 200) {
                        this.toast.success('更新房间成功🚀', {
                            duration: 500,
                            position: 'top-right',
                        });
                        this.roomsResource.reload();
                    } else {
                        const message = res.error?.message ?? '未知错误';
                        this.toast.error('更新房间失败🚀：' + message, {
                            duration: 500,
                            position: 'top-right',
                        });
                    }
                },
                error: (err) => {
                    console.error(err);
                    this.toast.error('更新房间失败，请稍后再试', {
                        duration: 500,
                        position: 'top-right',
                    });
                },
            })
    }

    public deleteRoom(id: string | number) {
        const dialogRef = this.dialog.open(Confirm, {
            width: '400px',
            data: {
                title: '确定删除',
                description: '请确定是否删除？',
            },
        });
        dialogRef
            .afterClosed()
            .pipe(
                filter((res) => res === true),
                switchMap(() =>
                    this.roomApi.delete(
                        typeof id === 'string' ? parseInt(id, 10) : id
                    )
                )
            )
            .subscribe((res) => {
                if (res.status === 200) {
                    this.toast.success('删除房间成功🚀', {
                        duration: 500,
                        position: 'top-right',
                    });
                    this.roomsResource.reload();
                } else {
                    this.toast.error('删除房间失败:' + res.error.message, {
                        duration: 500,
                        position: 'top-right',
                    });
                }
            });
    }

    public addOrderalog(room: IRoom) {
        const dialogRef = this.dialog.open(AddCustomerRoomDialog, {
            width: '400px',
            data: room,
        });

        dialogRef
            .afterClosed()
            .pipe(
                filter((res) => !!res),
                map((res) => {
                    const checkInTime = res.checkInTime as {
                        beginDate: Date;
                        endDate: Date;
                    };
                    const beginDate = checkInTime.beginDate;
                    beginDate.setHours(12, 0, 0);
                    const endDate = checkInTime.endDate;
                    endDate.setHours(12, 0, 0);
                    res.beginDate = beginDate;
                    res.endDate = endDate;
                    return res;
                }),
                switchMap((res) => this.orderApi.create(res))
            )
            .subscribe((res) => {
                if (res.status === 200) {
                    this.toast.success('入住成功🚀', {
                        duration: 500,
                        position: 'top-right',
                    });
                    this.roomsResource.reload();
                } else {
                    this.toast.error('入住失败，请稍后再试');
                }
            });
    }

    public layoutChange(next: string | MatButtonToggleChange) {
        const value = (
            next instanceof MatButtonToggleChange ? next.value : next
        ) as RoomLayout;

        this.activeLayout.set(value ?? 'card');

        this.router.navigate([], {
            queryParams: { layout: value ?? 'card' },
            queryParamsHandling: 'merge',
            replaceUrl: true, // 不想把每次切视图塞进浏览器历史记录可加
        });
    }
}
