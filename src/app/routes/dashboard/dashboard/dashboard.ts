import { Component, computed, inject, signal } from '@angular/core';
import { ApexOptions, NgxApexchartsModule } from 'ngx-apexcharts';
import { RoomGroupDashboardRoom } from 'src/app/core/models/room-groups';
import { CustomerData } from 'src/app/core/services/customers';
import { RoomData } from 'src/app/core/services/room';
import { RoomGroupData } from 'src/app/core/services/room-group';
import { Breadcrumb } from 'src/app/shared/components';
import { LoadingShade } from 'src/app/shared/components/loading-shade';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';

type ApexOptionsResponse = ApexOptions & { show: boolean };

@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard.html',
    styleUrls: ['./dashboard.scss'],
    imports: [
        NgxApexchartsModule,
        MatCardModule,
        MatIconModule,
        MatPaginatorModule,
        LoadingShade,
        Breadcrumb,
    ],
})
export class Dashboard {
    private customerApi = inject(CustomerData);
    private roomApi = inject(RoomData);
    private roomGroupApi = inject(RoomGroupData);

    private roomResource = this.roomApi.getRoomStatusStatResource();
    private customerResource =
        this.customerApi.getPastWeekCustomerCountStatResource();
    private roomGroupDashboardResource =
        this.roomGroupApi.getDashboardResource();

    protected loading = computed(
        () =>
            this.roomResource.isLoading() ||
            this.customerResource.isLoading() ||
            this.roomGroupDashboardResource.isLoading()
    );

    protected roomGroupDashboards = computed(() => {
        const res = this.roomGroupDashboardResource.value();
        if (!res || res.status !== 200) {
            return [];
        }
        return res.data ?? [];
    });

    protected overallSummary = computed(() => {
        const groups = this.roomGroupDashboards();
        const rooms = groups.flatMap((item) => item.rooms);
        return {
            groupCount: groups.length,
            totalRooms: groups.reduce(
                (sum, item) => sum + item.summary.total,
                0
            ),
            vacantRooms: rooms.filter((room) => room.status === 1).length,
            occupiedRooms: rooms.filter((room) => room.status === 2).length,
        };
    });

    protected selectedGroupId = signal<string | null>(null);
    protected roomPageIndex = signal(0);
    protected roomPageSize = signal(12);

    protected selectedRoomGroup = computed(() => {
        const groups = this.roomGroupDashboards();
        return (
            groups.find((item) => item.group.id === this.selectedGroupId()) ??
            groups[0] ??
            null
        );
    });

    protected paginatedRooms = computed(() => {
        const rooms = this.selectedRoomGroup()?.rooms ?? [];
        const start = this.roomPageIndex() * this.roomPageSize();
        return rooms.slice(start, start + this.roomPageSize());
    });

    protected selectGroup(groupId: string): void {
        if (this.selectedGroupId() === groupId) {
            return;
        }
        this.selectedGroupId.set(groupId);
        this.roomPageIndex.set(0);
    }

    protected onRoomPageEvent(event: PageEvent): void {
        this.roomPageIndex.set(event.pageIndex);
        this.roomPageSize.set(event.pageSize);
    }

    protected roomGroupTypeText(type: string): string {
        return type === 'FLOOR' ? '楼层分组' : '区域分组';
    }

    protected roomStatusText(status: number): string {
        switch (status) {
            case 1:
                return '空闲';
            case 2:
                return '占用';
            default:
                return '未知';
        }
    }

    protected roomStatusClass(status: number): string {
        switch (status) {
            case 1:
                return 'status-vacant';
            case 2:
                return 'status-occupied';
            default:
                return 'status-unknown';
        }
    }

    protected countRoomsByStatus(
        rooms: RoomGroupDashboardRoom[],
        status: number
    ): number {
        return rooms.filter((room) => room.status === status).length;
    }

    protected roomStatusDonutChart = computed<ApexOptionsResponse>(() => {
        const baseOptions: ApexOptionsResponse = {
            show: false,
            chart: {
                type: 'donut',
                height: '300px',
            },
            title: {
                text: '房间状态统计',
            },
        };

        if (!this.roomResource.hasValue()) {
            return baseOptions;
        }
        const res = this.roomResource.value();
        if (res.status !== 200) {
            return baseOptions;
        }
        return {
            ...baseOptions,
            show: true,
            series: [res.data.inUseNums, res.data.notUsedNums],
            labels: ['占用', '空闲'],
        };
    });

    protected pastWeekCustomerCountChart = computed<ApexOptionsResponse>(() => {
        const baseOptions: ApexOptionsResponse = {
            show: false,
            chart: {
                type: 'line',
                height: '300px',
            },
            title: {
                text: '过去一周的入住客户数量变化',
            },
        };
        if (!this.customerResource.hasValue()) {
            return baseOptions;
        }
        const res = this.customerResource.value();
        if (res.status !== 200) {
            return baseOptions;
        }
        return {
            ...baseOptions,
            show: true,
            series: [
                {
                    name: '入住客户数量',
                    data: res.data.pastWeekCustomerCounts.map(
                        (v) => v.customerCount
                    ),
                },
            ],
            xaxis: {
                categories: res.data.pastWeekCustomerCounts.map(
                    (v) => v.checkInDate
                ),
            },
        };
    });
}
