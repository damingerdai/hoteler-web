import { filter, map, switchMap } from 'rxjs/operators';

import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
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

import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RoomData } from 'src/app/core/services/room';
import { IRoom, ListPageResponse } from 'src/app/core/models';
import { of } from 'rxjs';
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
        ReactiveFormsModule,

        Breadcrumb,
        EmptyState,
        RoomCard,
        RoomTable,
    ],
})
export class RoomPage {
    private router = inject(Router);
    private dialog = inject(MatDialog);
    private fb = inject(FormBuilder);
    private roomApi = inject(RoomData);
    private orderApi = inject(OrderData);
    private toast = inject(HotToastService);

    protected page = signal(1);
    protected pageSize = signal(10);
    protected roomsResource = httpResource<
        ListPageResponse<IRoom>
    >(
        () =>
            `api/v1/rooms?page=${this.page()}&pageSize=${this.pageSize()}`
    );
    protected roomResponse = computed(() =>
        this.roomsResource.value()
    );
    protected total = computed(() => this.roomResponse()?.count ?? 0);
    protected isLoading = computed(() => this.roomsResource.isLoading());
    protected readonly rooms = computed(() => this.roomResponse()?.data ?? []);
    protected layout = input<RoomLayout>('card');
    protected readonly activeLayout = linkedSignal<RoomLayout>(() => this.layout());



    public roomForm: FormGroup;;

    constructor() {
        this.roomForm = this.fb.group({
            status: [0],
        });

        // this.roomForm
        //     .get('status')
        //     .valueChanges.pipe(
        //         // tap(() => this.isLoading.set(true)),
        //         map((res) =>
        //             typeof res !== 'number' ? parseInt(res, 10) : res
        //         ),
        //         switchMap((s) =>
        //             s ? this.roomApi.list({ status: s }) : this.roomApi.list()
        //         )
        //     )
        //     .subscribe({
        //         next: (res) => {
        //             if (res.status === 200) {
        //                 this.rooms.set(res.data);
        //             }
        //             // this.isLoading.set(false);
        //         },
        //         // error: () => this.isLoading.set(false),
        //     });
    }

    pageChanged(event: { pageIndex: number; pageSize: number }) {
        this.page.set(event.pageIndex + 1);
        this.pageSize.set(event.pageSize);
        this.roomsResource.reload();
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
            .subscribe(
                () => {
                    this.toast.success('创建房间成功🚀', {
                        duration: 500,
                        position: 'top-right',
                    });
                },
                (err) => {
                    console.error(err);
                },
                () => this.fetchAllRooms()
            );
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
            .subscribe(
                (res) => {
                    if (res.status === 200) {
                        this.toast.success('更新房间成功🚀', {
                            duration: 500,
                            position: 'top-right',
                        });
                    } else {
                        const message = res.error.message;
                        this.toast.error('更新房间失败🚀：' + message, {
                            duration: 500,
                            position: 'top-right',
                        });
                    }
                },
                (err) => {
                    console.error(err);
                },
                () => this.fetchAllRooms()
            );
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
                    this.fetchAllRooms();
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
                    this.fetchAllRooms();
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

    private fetchAllRooms() {
        // this.isLoading.set(true);
        const status = this.roomForm.get('status')?.value;
        of(status)
            .pipe(
                map((res) =>
                    typeof res !== 'number' ? parseInt(res, 10) : res
                ),
                switchMap((s) =>
                    s ? this.roomApi.list({ status: s }) : this.roomApi.list()
                )
            )
            .subscribe({
                next: () => {
                    // if (res.status === 200) {
                    //     this.rooms.set(res.data);
                    // }
                    //this.isLoading.set(false);
                },
                // error: () => this.isLoading.set(false),
            });
    }
}
