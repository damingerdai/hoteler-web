import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { CreateRoomGroupItem } from '../../models/room-groups';
import { Observable } from 'rxjs';
import { DataResponse } from '../../models';

@Service()
export class RoomGroupData {
    private api = inject(HttpClient);

    public create(
        roomGroup: CreateRoomGroupItem
    ): Observable<DataResponse<string>> {
        return this.api.post<DataResponse<string>>(
            'api/v1/room-groups',
            roomGroup
        );
    }
}
