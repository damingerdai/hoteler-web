import { CurrencyPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IRoom, Rooms } from 'src/app/core/models';

@Component({
    imports: [
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatTooltipModule,
        CurrencyPipe,
    ],
    selector: 'app-room-table',
    styleUrl: './room-table.scss',
    templateUrl: './room-table.html',
})
export class RoomTable {
    protected rooms = input.required<Rooms>();
    protected displayedColumns = [
        'no',
        'roomname',
        'price',
        'status',
        'action',
    ];

    checkIn = output<(room: IRoom) => void>();
    updateRoom = output<(room: IRoom) => void>();
    deleteRoom = output<(roomId: string) => void>();
}
